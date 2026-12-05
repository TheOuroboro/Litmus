import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../server/app.js';
import { validateInput, isValidAnalysis } from '../server/validate.js';
import { runAnalysis, AnalysisError } from '../server/analyse.js';
import { mockAnalysis } from '../shared/mockAnalysis.js';
import type { AnalyseResponse, AnalysisInput, ApiError } from '../shared/types.js';

process.env.LITMUS_MOCK = '1';

const good: AnalysisInput = {
  businessName: 'CampusRide',
  description: 'Shared rides for university students in Lagos at fixed prices.',
  targetCustomer: 'Lagos university students',
  stage: 'Just an idea',
};

/** validateInput(good), unwrapped: these tests only need the normalised input. */
function goodInput(): AnalysisInput {
  const r = validateInput(good);
  assert.ok(r.ok);
  return r.data;
}

async function listen(): Promise<{ server: Server; base: string }> {
  const server = createApp().listen(0);
  await new Promise<void>((r) => server.once('listening', () => r()));
  return { server, base: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
}

/** Restores an env var; assigning `undefined` to process.env would store the string "undefined". */
function restoreEnv(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

const postJson = (url: string, body: string) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });

let server: Server;
let base: string;

before(async () => {
  ({ server, base } = await listen());
});

after(() => {
  server.close();
});

test('validateInput accepts a good request and trims whitespace', () => {
  const r = validateInput({ ...good, businessName: '  CampusRide  ' });
  assert.ok(r.ok);
  assert.equal(r.data.businessName, 'CampusRide');
});

test('validateInput rejects empty fields', () => {
  for (const key of Object.keys(good)) {
    const r = validateInput({ ...good, [key]: '   ' });
    assert.equal(r.ok, false, key);
  }
});

test('validateInput rejects description over 500 chars and unknown stage', () => {
  assert.equal(validateInput({ ...good, description: 'x'.repeat(501) }).ok, false);
  assert.equal(validateInput({ ...good, stage: 'Unicorn' }).ok, false);
});

test('mock analysis matches the analysis schema', () => {
  assert.equal(isValidAnalysis(mockAnalysis(good)), true);
  assert.equal(isValidAnalysis({}), false);
});

test('GET /api/health', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok', mode: 'demo' });
});

test('POST /api/analyse returns 400 on bad input', async () => {
  const res = await postJson(`${base}/api/analyse`, JSON.stringify({ ...good, businessName: '' }));
  assert.equal(res.status, 400);
  assert.match(((await res.json()) as ApiError).error, /Business name/);
});

test('POST /api/analyse returns 400 on malformed JSON', async () => {
  const res = await postJson(`${base}/api/analyse`, '{oops');
  assert.equal(res.status, 400);
});

test('POST /api/analyse returns a full analysis (demo mode)', async () => {
  const res = await postJson(`${base}/api/analyse`, JSON.stringify(good));
  assert.equal(res.status, 200);
  const body = (await res.json()) as AnalyseResponse;
  assert.equal(body.meta.mock, true);
  assert.equal(body.input.businessName, 'CampusRide');
  assert.equal(isValidAnalysis(body.analysis), true);
  assert.equal(body.analysis.topRisks.length, 3);
  assert.equal(body.analysis.actionPlan.length, 4);
});

// ---- Claude call (fetch is stubbed, no network, no API key needed) ----

interface StubCall {
  url: string;
  body: Record<string, any>;
}

// The SDK client is created once and keeps the fetch it saw first, so one stub
// serves every test and reads the reply for the current test from here.
let claudeReplyBody: unknown;
let claudeCalls: StubCall[] = [];
async function claudeFetch(url: string | URL | Request, init?: RequestInit): Promise<Response> {
  claudeCalls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
  return new Response(JSON.stringify(claudeReplyBody), { status: 200, headers: { 'content-type': 'application/json' } });
}

async function withClaudeStub<T>(reply: unknown, fn: (calls: StubCall[]) => Promise<T>): Promise<T> {
  const saved = { fetch: globalThis.fetch, mock: process.env.LITMUS_MOCK, key: process.env.ANTHROPIC_API_KEY };
  claudeReplyBody = reply;
  const calls = (claudeCalls = []);
  globalThis.fetch = claudeFetch as typeof fetch;
  delete process.env.LITMUS_MOCK;
  process.env.ANTHROPIC_API_KEY = 'test-key';
  try {
    return await fn(calls);
  } finally {
    globalThis.fetch = saved.fetch;
    restoreEnv('LITMUS_MOCK', saved.mock);
    restoreEnv('ANTHROPIC_API_KEY', saved.key);
  }
}

const claudeReply = (text: string, stop_reason = 'end_turn') => ({
  id: 'msg_test',
  type: 'message',
  role: 'assistant',
  model: 'claude-opus-5-5',
  content: [{ type: 'text', text }],
  stop_reason,
  stop_details: null,
  usage: { input_tokens: 1, output_tokens: 1 },
});

const isAnalysisError = (status: number) => (err: unknown) => err instanceof AnalysisError && err.status === status;

test('runAnalysis sends a structured-output request and returns the parsed analysis', async () => {
  const sample = mockAnalysis(good);
  sample.verdict.score = 140; // gets clamped
  await withClaudeStub(claudeReply(JSON.stringify(sample)), async (calls) => {
    const { analysis, model, mock } = await runAnalysis(goodInput());
    assert.equal(mock, false);
    assert.equal(model, 'claude-opus-5-5');
    assert.equal(analysis.verdict.score, 100);
    const body = calls[0]!.body;
    assert.equal(body.model, 'claude-opus-5-5');
    assert.equal(body.output_config.format.type, 'json_schema');
    assert.equal(body.fallbacks, 'default');
    assert.equal(body.tool_choice, undefined);
  });
});

test('runAnalysis rejects an analysis with the wrong shape', async () => {
  await withClaudeStub(claudeReply(JSON.stringify({ verdict: {} })), async () => {
    await assert.rejects(runAnalysis(goodInput()), isAnalysisError(502));
  });
});

test('runAnalysis turns a refusal into a 422', async () => {
  await withClaudeStub(claudeReply('', 'refusal'), async () => {
    await assert.rejects(runAnalysis(goodInput()), isAnalysisError(422));
  });
});

test('production without an API key reports unconfigured instead of serving demo data', async () => {
  const saved = { env: process.env.NODE_ENV, mock: process.env.LITMUS_MOCK, key: process.env.ANTHROPIC_API_KEY };
  process.env.NODE_ENV = 'production';
  delete process.env.LITMUS_MOCK;
  delete process.env.ANTHROPIC_API_KEY;
  try {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 503);
    assert.equal(((await health.json()) as { mode: string }).mode, 'unconfigured');
    const res = await postJson(`${base}/api/analyse`, JSON.stringify(good));
    assert.equal(res.status, 503);
  } finally {
    restoreEnv('NODE_ENV', saved.env);
    restoreEnv('LITMUS_MOCK', saved.mock);
    restoreEnv('ANTHROPIC_API_KEY', saved.key);
  }
});

test('rate limit message uses the configured limit', async () => {
  process.env.RATE_LIMIT_PER_HOUR = '1';
  const limited = await listen();
  try {
    await postJson(`${limited.base}/api/analyse`, '{}');
    const res = await postJson(`${limited.base}/api/analyse`, '{}');
    assert.equal(res.status, 429);
    assert.match(((await res.json()) as ApiError).error, /run 1 analyses/);
  } finally {
    delete process.env.RATE_LIMIT_PER_HOUR;
    limited.server.close();
  }
});
