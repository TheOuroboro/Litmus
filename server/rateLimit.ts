// Per-IP rate limit for /api/analyse.
//
// With Upstash Redis configured (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN,
// or the KV_REST_API_* names the Vercel integration sets) the limit is shared by
// every serverless instance. Without it, it falls back to an in-memory limit per
// process, which is fine locally but easy to get around on Vercel.

import type { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const WINDOW_MS = 60 * 60 * 1000; // 1 hour

export function hasSharedStore(): boolean {
  const env = process.env;
  return Boolean(
    (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) || (env.KV_REST_API_URL && env.KV_REST_API_TOKEN),
  );
}

export function createAnalyseLimiter(): RequestHandler {
  const limit = Number(process.env.RATE_LIMIT_PER_HOUR) || 20;
  const message = `You have run ${limit} analyses this hour. Take a break and come back soon.`;

  if (!hasSharedStore()) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('[litmus] No Upstash Redis configured: rate limit is per instance only.');
    }
    return rateLimit({
      windowMs: WINDOW_MS,
      limit,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: message },
    });
  }

  const ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(limit, '1 h'),
    prefix: 'litmus:analyse',
  });

  return async function sharedLimiter(req, res, next): Promise<void> {
    try {
      const result = await ratelimit.limit(req.ip ?? 'unknown');
      res.set('RateLimit-Limit', String(result.limit));
      res.set('RateLimit-Remaining', String(Math.max(0, result.remaining)));
      if (!result.success) {
        res.set('Retry-After', String(Math.max(1, Math.ceil((result.reset - Date.now()) / 1000))));
        res.status(429).json({ error: message });
        return;
      }
    } catch (err) {
      // If Redis is unreachable, let the request through rather than take the app down.
      console.error('[litmus] Rate limit store error:', err instanceof Error ? err.message : err);
    }
    next();
  };
}
