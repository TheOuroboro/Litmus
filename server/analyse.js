import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { LITMUS_SYSTEM_PROMPT, AnalysisSchema, buildUserMessage } from './litmusPrompt.js';
import { mockAnalysis } from './mockAnalysis.js';

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const DEFAULT_EFFORT = 'low';

// Models that accept `fallbacks: "default"`: if a safety classifier declines the
// request, the API re-runs it on a fallback model instead of returning a refusal.
const SERVER_FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2']);

// Keep the whole call (including one retry) inside the serverless function's
// maxDuration in vercel.json, so users get a clean error instead of a crash.
const CLAUDE_TIMEOUT_MS = 90_000;

let client;
function getClient() {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: CLAUDE_TIMEOUT_MS, maxRetries: 1 });
  }
  return client;
}

const isProduction = () => process.env.NODE_ENV === 'production';

/** Demo mode: forced with LITMUS_MOCK=1, or automatic when there is no API key outside production. */
export function isMockMode() {
  if (process.env.LITMUS_MOCK === '1') return true;
  return !process.env.ANTHROPIC_API_KEY && !isProduction();
}

/** In production a missing API key is a deploy mistake: fail loudly rather than serve sample results. */
export function isMisconfigured() {
  return !isMockMode() && !process.env.ANTHROPIC_API_KEY;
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

  if (isMisconfigured()) {
    console.error('[litmus] ANTHROPIC_API_KEY is not set in production.');
    throw new AnalysisError('Litmus is not configured yet. Please try again later.', 503);
  }

  const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  const effort = process.env.ANTHROPIC_EFFORT || DEFAULT_EFFORT;
  const useFallbacks = SERVER_FALLBACK_MODELS.has(model);

  let response;
  try {
    // create(), not parse(): parse() throws on a refusal before we can read stop_reason.
    // betaZodOutputFormat still sends the schema (minus the constraints the API
    // doesn't support); AnalysisSchema checks the full shape below.
    response = await getClient().beta.messages.create({
      model,
      max_tokens: 16000,
      system: LITMUS_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildUserMessage(input) }],
      output_config: { effort, format: betaZodOutputFormat(AnalysisSchema) },
      ...(useFallbacks ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      console.error('[litmus] Claude API key rejected (401).');
      throw new AnalysisError('Litmus is not configured correctly. Please tell the Litmus team.', 500);
    }
    if (err instanceof Anthropic.RateLimitError) {
      throw new AnalysisError('Litmus is busy right now. Try again in a minute.', 503);
    }
    if (err instanceof Anthropic.APIConnectionTimeoutError) {
      console.error('[litmus] Claude API timed out.');
      throw new AnalysisError('The analysis took too long. Please try again.', 504);
    }
    console.error('[litmus] Claude API error:', err?.status, err?.message);
    throw new AnalysisError('Claude could not complete the analysis. Please try again.');
  }

  if (response.stop_reason === 'refusal') {
    console.warn('[litmus] Claude declined the request:', response.stop_details?.category ?? 'unknown');
    throw new AnalysisError('Litmus could not analyse this idea. Try describing it differently.', 422);
  }

  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* handled below */
  }
  const parsed = AnalysisSchema.safeParse(json);
  if (!parsed.success) {
    console.error('[litmus] Incomplete analysis. stop_reason:', response.stop_reason);
    throw new AnalysisError('The analysis came back incomplete. Please run it again.');
  }

  const analysis = parsed.data;
  analysis.verdict.score = Math.max(0, Math.min(100, Math.round(analysis.verdict.score)));
  // response.model is the model that actually answered (it differs if a fallback ran).
  return { analysis, model: response.model ?? model, mock: false };
}
