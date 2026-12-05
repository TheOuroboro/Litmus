// Local / self-hosted entry point. On Vercel, api/index.ts is used instead.
import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { isMockMode, isMisconfigured } from './analyse.js';
import { hasSharedStore } from './rateLimit.js';

const app = createApp();
const PORT = Number(process.env.PORT) || 3001;

// If the frontend has been built (npm run build), serve it too — one process for everything.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`[litmus] API listening on http://localhost:${PORT}`);
  if (isMockMode()) {
    console.log('[litmus] DEMO MODE: returning sample analyses (no API key, or LITMUS_MOCK=1).');
  }
  if (isMisconfigured()) {
    console.error('[litmus] ANTHROPIC_API_KEY is not set: /api/analyse will return 503.');
  }
  if (!hasSharedStore()) {
    console.log('[litmus] Rate limit: in-memory (set UPSTASH_REDIS_REST_URL/TOKEN to share it).');
  }
});
