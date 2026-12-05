import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { validateInput, isValidAnalysis } from '../server/validate.js';
import { mockAnalysis } from '../server/mockAnalysis.js';
import { runAnalysis, AnalysisError } from '../server/analyse.js';

process.env.LITMUS_MOCK = '1';

const good = {
  businessName: 'CampusRide',
  description: 'Shared rides for university students in Lagos at fixed prices.',
  targetCustomer: 'Lagos university students',
  stage: 'Just an idea',
};

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('validateInput accepts a good request and trims whitespace', () => {
  const r = validateInput({ ...good, businessName: '  CampusRide  ' });
  assert.equal(r.ok, true);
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
  const res = await fetch(`${base}/api/analyse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...good, businessName: '' }),
  });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /Business name/);
});

test('POST /api/analyse returns 400 on malformed JSON', async () => {
  const res = await fetch(`${base}/api/analyse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{oops',
  });
  assert.equal(res.status, 400);
});

test('POST /api/analyse returns a full analysis (demo mode)', async () => {
  const res = await fetch(`${base}/api/analyse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(good),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.meta.mock, true);
  assert.equal(body.input.businessName, 'CampusRide');
  assert.equal(isValidAnalysis(body.analysis), true);
  assert.equal(body.analysis.topRisks.length, 3);
  assert.equal(body.analysis.actionPlan.length, 4);
});

// ---- Claude call (fetch is stubbed, no network, no API key needed) ----

// The SDK client is created once and keeps the fetch it saw first, so one stub
// serves every test and reads the reply for the current test from here.
let claudeReplyBody;
let claudeCalls = [];
async function claudeFetch(url, init) {
  claudeCalls.push({ url: String(url), body: JSON.parse(init.body) });
  return new Response(JSON.stringify(claudeReplyBody), { status: 200, headers: { 'content-type': 'application/json' } });
}

async function withClaudeStub(reply, fn) {
  const saved = { fetch: globalThis.fetch, mock: process.env.LITMUS_MOCK, key: process.env.ANTHROPIC_API_KEY };
  claudeReplyBody = reply;
  const calls = (claudeCalls = []);
  globalThis.fetch = claudeFetch;
  delete process.env.LITMUS_MOCK;
  process.env.ANTHROPIC_API_KEY = 'test-key';
  try {
    return await fn(calls);
  } finally {
    globalThis.fetch = saved.fetch;
    process.env.LITMUS_MOCK = saved.mock;
    if (saved.key === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = saved.key;
  }
}

const claudeReply = (text, stop_reason = 'end_turn') => ({
  id: 'msg_test',
  type: 'message',
  role: 'assistant',
  model: 'claude-opus-5-5',
  content: [{ type: 'text', text }],
  stop_reason,
  stop_details: null,
  usage: { input_tokens: 1, output_tokens: 1 },
});

test('runAnalysis sends a structured-output request and returns the parsed analysis', async () => {
  const sample = mockAnalysis(good);
  sample.verdict.score = 140; // gets clamped
  await withClaudeStub(claudeReply(JSON.stringify(sample)), async (calls) => {
    const { analysis, model, mock } = await runAnalysis(validateInput(good).data);
    assert.equal(mock, false);
    assert.equal(model, 'claude-opus-5-5');
    assert.equal(analysis.verdict.score, 100);
    const body = calls[0].body;
    assert.equal(body.model, 'claude-opus-5-5');
    assert.equal(body.output_config.format.type, 'json_schema');
    assert.equal(body.fallbacks, 'default');
    assert.equal(body.tool_choice, undefined);
  });
});

test('runAnalysis rejects an analysis with the wrong shape', async () => {
  await withClaudeStub(claudeReply(JSON.stringify({ verdict: {} })), async () => {
    await assert.rejects(runAnalysis(validateInput(good).data), (err) => err instanceof AnalysisError && err.status === 502);
  });
});

test('runAnalysis turns a refusal into a 422', async () => {
  await withClaudeStub(claudeReply('', 'refusal'), async () => {
    await assert.rejects(runAnalysis(validateInput(good).data), (err) => err instanceof AnalysisError && err.status === 422);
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
    assert.equal((await health.json()).mode, 'unconfigured');
    const res = await fetch(`${base}/api/analyse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(good),
    });
    assert.equal(res.status, 503);
  } finally {
    process.env.NODE_ENV = saved.env;
    process.env.LITMUS_MOCK = saved.mock;
    if (saved.key !== undefined) process.env.ANTHROPIC_API_KEY = saved.key;
  }
});

test('rate limit message uses the configured limit', async () => {
  process.env.RATE_LIMIT_PER_HOUR = '1';
  const limited = createApp().listen(0);
  await new Promise((r) => limited.once('listening', r));
  const url = `http://127.0.0.1:${limited.address().port}/api/analyse`;
  const post = () => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  try {
    await post();
    const res = await post();
    assert.equal(res.status, 429);
    assert.match((await res.json()).error, /run 1 analyses/);
  } finally {
    delete process.env.RATE_LIMIT_PER_HOUR;
    limited.close();
  }
});
