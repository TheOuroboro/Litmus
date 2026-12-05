# Litmus — project guide for Claude Code

Litmus is an AI business-idea stress-tester. A founder enters a business name, idea, target customer and stage; Claude returns a structured analysis (readiness score, market, top 3 risks, revenue model, competitors, 30-day plan).

Built by Team Litmus (Abdulrahman Nurudeen Olaoluwa, Aroninuola Foluke Glory, Fatai Adam, Isijola Marvellous) for the Claude Builder Club hackathon at UNILAG. The Claude Builder Club has asked for the GitHub repo link so Anthropic's Student Programs team can review it, so code quality and the README matter.

## Stack

- Frontend: React 18 + Vite + TypeScript (strict), React Router, plain CSS (`client/src/index.css`), `lucide-react` icons
- Backend: Node.js + Express + TypeScript (strict, ESM) in `server/`, run with `tsx` (no compile step). Relative imports use `.js` extensions (NodeNext), e.g. `'../shared/types.js'`.
- AI: `@anthropic-ai/sdk` 1.x, model `claude-opus-5-5` (effort `low`), structured outputs (`output_config.format`) from the zod `AnalysisSchema` in `server/litmusPrompt.ts`, server-side `fallbacks: "default"` for refusals. Opus 5.5 rejects forced `tool_choice`, so don't go back to a forced tool call.
- Deploy: Vercel. `api/index.ts` (compiled by Vercel) wraps the Express app as one serverless function; `vercel.json` rewrites `/api/*` to it and serves `client/dist`
- Stateless: no database, no auth

## Layout

```
shared/        types.ts (Analysis, AnalysisInput, AnalyseResponse...) + mockAnalysis.ts — used by frontend and backend
client/src/    main.tsx, App.tsx, index.css, pages/ (Landing, Analyse), components/, lib/ (api.ts, summary.ts)
server/        app.ts (routes, errors), analyse.ts (Claude call + demo mode),
               litmusPrompt.ts (system prompt + zod schema), rateLimit.ts (Upstash or in-memory), validate.ts,
               index.ts (local server)
api/index.ts   Vercel entry
test/          api.test.ts (node:test via tsx; demo mode, Claude calls stubbed)
```

## Commands

```
npm install
npm run dev          # Vite on :5173 + API on :3001 (proxy /api)
npm run typecheck    # tsc strict: tsconfig.json (frontend) + tsconfig.server.json (server, api, shared, test)
npm test             # backend tests
npm run build        # typecheck + build client/dist
npm run build:demo   # single-file preview build in client/dist-demo (no backend, sample results)
npm start            # serve API + built frontend on :3001
```

Env (`.env`, see `.env.example`): `ANTHROPIC_API_KEY` (without it the API runs in demo mode locally; in production it returns 503), optional `ANTHROPIC_MODEL`, `ANTHROPIC_EFFORT`, `LITMUS_MOCK=1`, `RATE_LIMIT_PER_HOUR`, `UPSTASH_REDIS_REST_URL`/`_TOKEN` (shared rate limit).

## Design system (keep it consistent)

Light, modern SaaS look inspired by vrede.app and t-yap.com: Plus Jakarta Sans, brand blue `--brand #2f49f5` with litmus red `--red #f0435a` for risk, rounded cards (20–28px), soft shadows, pill buttons, glass sticky nav, icon tiles in soft tints. All tokens are CSS variables at the top of `client/src/index.css`. No emoji icons; use lucide-react. Must work at 375px wide.

## Conventions and gotchas

- TypeScript strict; shared types live in `shared/types.ts` and are the single source of truth for the API contract. `server/litmusPrompt.ts` has a compile-time check that `z.infer<typeof AnalysisSchema>` equals `Analysis`, so change both together.
- In `useEffect`, never return an expression body like `useEffect(() => window.scrollTo(...))`: newer Chrome returns a Promise from `scrollTo`, React treats it as a cleanup and crashes. Always use a block body.
- `__LITMUS_DEMO__` is a Vite define: true only in `build:demo` (MemoryRouter + local mock, no fetch).
- Never commit `.env`. Commits so far use author "Team Litmus".

## Status

Done: full app working end to end, frontend redesigned and migrated to TypeScript, tests passing, demo build. Production hardening: current model + SDK 1.x, structured outputs, refusal/timeout handling, shared rate limit, helmet + Vercel security headers, no idea text in logs, 503 when the key is missing in production, GitHub Actions CI. Backend migrated to TypeScript (tsx, server typecheck, typed tests).

## Next phase (start here)

1. Push to GitHub and deploy to Vercel. On the first deploy, check that Vercel compiles `api/index.ts` and `/api/health` returns `live` (set `ANTHROPIC_API_KEY`, ideally Upstash too).
2. Run one real analysis against production and check the result renders.
