import Anthropic from '@anthropic-ai/sdk';
import { LITMUS_SYSTEM_PROMPT, ANALYSIS_SCHEMA, buildUserMessage } from './litmusPrompt.js';
import { isValidAnalysis } from './validate.js';
import { mockAnalysis } from './mockAnalysis.js';

export const DEFAULT_MODEL = 'claude-sonnet-4-5';

let client;
function getClient() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

export function isMockMode() {
  return process.env.LITMUS_MOCK === '1' || !process.env.ANTHROPIC_API_KEY;
}

export class AnalysisError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

/** Runs one Litmus analysis. Returns { analysis, model, mock }. */
export async function runAnalysis(input) {
  if (isMockMode()) {
    // Lets the team demo / build the UI without an API key.
    await new Promise((r) => setTimeout(r, 1800));
    return { analysis: mockAnalysis(input), model: 'mock', mock: true };
  }

  const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;

  let response;
  try {
    response = await getClient().messages.create({
      model,
      max_tokens: 3000,
      system: LITMUS_SYSTEM_PROMPT,
      tools: [
        {
          name: 'submit_analysis',
          description: 'Submit the structured Litmus business analysis.',
          input_schema: ANALYSIS_SCHEMA,
        },
      ],
      tool_choice: { type: 'tool', name: 'submit_analysis' },
      messages: [{ role: 'user', content: buildUserMessage(input) }],
    });
  } catch (err) {
    console.error('[litmus] Claude API error:', err?.status, err?.message);
    if (err?.status === 401) throw new AnalysisError('The server API key is invalid. Tell the Litmus team.', 500);
    if (err?.status === 429) throw new AnalysisError('Litmus is busy right now. Try again in a minute.', 503);
    throw new AnalysisError('Claude could not complete the analysis. Please try again.');
  }

  const toolUse = response.content.find((b) => b.type === 'tool_use' && b.name === 'submit_analysis');
  const analysis = toolUse?.input;

  if (!isValidAnalysis(analysis)) {
    console.error('[litmus] Unexpected response shape:', JSON.stringify(response.content).slice(0, 500));
    throw new AnalysisError('The analysis came back incomplete. Please run it again.');
  }

  analysis.verdict.score = Math.max(0, Math.min(100, Math.round(Number(analysis.verdict.score))));
  return { analysis, model, mock: false };
}
