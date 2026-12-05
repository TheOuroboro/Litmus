import express, { type ErrorRequestHandler, type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { validateInput } from './validate.js';
import { runAnalysis, isMockMode, isMisconfigured, AnalysisError } from './analyse.js';
import { createAnalyseLimiter } from './rateLimit.js';
import type { AnalyseResponse, ApiError } from '../shared/types.js';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1); // correct client IPs behind Vercel's proxy
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          'font-src': ["'self'", 'https://fonts.gstatic.com'],
          'img-src': ["'self'", 'data:'],
        },
      },
    }),
  );
  app.use(express.json({ limit: '10kb' }));

  if (process.env.NODE_ENV !== 'production') {
    app.use(cors({ origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/] }));
  }

  const analyseLimiter = createAnalyseLimiter();

  app.get('/api/health', (_req, res) => {
    if (isMisconfigured()) return res.status(503).json({ status: 'error', mode: 'unconfigured' });
    res.json({ status: 'ok', mode: isMockMode() ? 'demo' : 'live' });
  });

  app.post<never, AnalyseResponse | ApiError>('/api/analyse', analyseLimiter, async (req, res) => {
    const result = validateInput(req.body);
    if (!result.ok) return res.status(400).json({ error: result.error });

    // Log the shape of the request, never what the founder typed.
    const { businessName, description, targetCustomer, stage } = result.data;
    console.log(
      `[litmus] analyse request: stage="${stage}" chars=${businessName.length}/${description.length}/${targetCustomer.length}`,
    );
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

  // Malformed JSON, oversized bodies and anything else that escaped a route.
  const onError: ErrorRequestHandler = (err: { type?: string }, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return void res.status(400).json({ error: 'Invalid JSON body.' });
    if (err.type === 'entity.too.large') return void res.status(413).json({ error: 'Request too large.' });
    console.error('[litmus] error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  };
  app.use(onError);

  return app;
}
