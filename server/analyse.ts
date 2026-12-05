import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { LITMUS_SYSTEM_PROMPT, AnalysisSchema, buildUserMessage } from './litmusPrompt.js';
import { mockAnalysis } from '../shared/mockAnalysis.js';
import type { Analysis, AnalysisInput } from '../shared/types.js';

type Effort = 'low' | 'medium' | 'high' | 'xhigh' | 'max';
const EFFORTS: readonly Effort[] = ['low', 'medium', 'high', 'xhigh', 'max'];

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const DEFAULT_EFFORT: Effort = 'low';

// Models that accept `fallbacks: "default"`: if a safety classifier declines the
// request, the API re-runs it on a fallback model instead of returning a refusal.
const SERVER_FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2']);

// Keep the whole call (including one retry) inside the serverless function's
// maxDuration in vercel.json, so users get a clean error instead of a crash.
const CLAUDE_TIMEOUT_MS = 90_000;

let client: Anthropic | undefined;
function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: CLAUDE_TIMEOUT_MS, maxRetries: 1 });
  }
  return client;
}

const isProduction = () => process.env.NODE_ENV === 'production';

/** Demo mode: forced with LITMUS_MOCK=1, or automatic when there is no API key outside production. */
export function isMockMode(): boolean {
  if (process.env.LITMUS_MOCK === '1') return true;
  return !process.env.ANTHROPIC_API_KEY && !isProduction();
}

/** In production a missing API key is a deploy mistake: fail loudly rather than serve sample results. */
export function isMisconfigured(): boolean {
  return !isMockMode() && !process.env.ANTHROPIC_API_KEY;
}

/** An error with a user-facing message and the HTTP status to answer with. */
export class AnalysisError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
    this.name = 'AnalysisError';
  }
}

export interface AnalysisResult {
  analysis: Analysis;
  /** The model that actually answered ("mock" in demo mode). */
  model: string;
  mock: boolean;
}

function resolveEffort(): Effort {
  const value = process.env.ANTHROPIC_EFFORT;
  if (!value) return DEFAULT_EFFORT;
  if ((EFFORTS as readonly string[]).includes(value)) return value as Effort;
  console.warn(`[litmus] Ignoring unknown ANTHROPIC_EFFORT "${value}", using "${DEFAULT_EFFORT}".`);
  return DEFAULT_EFFORT;
}

/** Runs one Litmus analysis. */
export async function runAnalysis(input: AnalysisInput): Promise<AnalysisResult> {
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
  const effort = resolveEffort();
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
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    console.error('[litmus] Claude API error:', status, err instanceof Error ? err.message : err);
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
  let json: unknown = null;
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
