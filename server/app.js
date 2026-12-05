import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { validateInput } from './validate.js';
import { runAnalysis, isMockMode, AnalysisError } from './analyse.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1); // correct client IPs behind Vercel's proxy
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  if (process.env.NODE_ENV !== 'production') {
    app.use(cors({ origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/] }));
  }

  const analyseLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    limit: Number(process.env.RATE_LIMIT_PER_HOUR) || 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'You have run 20 analyses this hour. Take a break and come back soon.' },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', mode: isMockMode() ? 'demo' : 'live' });
  });

  app.post('/api/analyse', analyseLimiter, async (req, res) => {
    const result = validateInput(req.body);
    if (!result.ok) return res.status(400).json({ error: result.error });

    console.log('[litmus] analyse request:', JSON.stringify(result.data));
    const started = Date.now();

    try {
      const { analysis, model, mock } = await runAnalysis(result.data);
      console.log(`[litmus] done in ${Date.now() - started}ms (model: ${model})`);
      res.json({ input: result.data, analysis, meta: { model, mock, ms: Date.now() - started } });
    } catch (err) {
      const status = err instanceof AnalysisError ? err.status : 500;
      if (!(err instanceof AnalysisError)) console.error('[litmus] unexpected error:', err);
      res.status(status).json({ error: err instanceof AnalysisError ? err.message : 'Something went wrong. Please try again.' });
    }
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // Malformed JSON etc.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' });
    console.error('[litmus] error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  });

  return app;
}
