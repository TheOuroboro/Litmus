import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { validateInput, isValidAnalysis } from '../server/validate.js';
import { mockAnalysis } from '../server/mockAnalysis.js';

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
