# Litmus

**Stress-test your business idea in 30 seconds.**

Litmus is an AI business analyst for student entrepreneurs and first-time founders. Enter your idea, target customer and stage. Litmus returns a structured, honest analysis:

- ⚡ **Readiness score** (0–100) with a one-line verdict
- 🟢 **Market opportunity**: size, trend, ideal customer
- 🔴 **Top 3 risks** and how to get ahead of them
- 💰 **Revenue model**: two models with real price points
- 🏁 **Main competitors**: strengths and gaps you can use
- 📅 **30-day action plan**, week by week

Built by **Team Litmus** (Abdulrahman Nurudeen Olaoluwa, Aroninuola Foluke Glory, Fatai Adam, Isijola Marvellous) at the Claude Builder Club hackathon, University of Lagos, April 2026.

## How Litmus uses Claude

Claude is the whole analysis engine. Every request is one Claude API call with:

- a **custom system prompt** (`server/litmusPrompt.ts`) that makes Claude act as a blunt VC-grade analyst and adapt to the founder's market and stage
- **structured outputs**: the reply is constrained to a JSON schema built from a zod schema (`AnalysisSchema`), so it always renders straight into cards. There is no fragile parsing of free text.
- **server-side validation** of the full shape (exact counts of risks, competitors and weeks) with the same zod schema before anything reaches the user
- **refusal handling** with server-side fallbacks, a request timeout, and clear error messages for every failure

Claude Code was also used to scaffold and build the app.

## Tech stack

| Layer    | Tech                                                       |
| -------- | ---------------------------------------------------------- |
| Frontend | React 18 + Vite + TypeScript (strict), React Router, plain CSS |
| Backend  | Node.js + Express + TypeScript (strict), one Vercel serverless function |
| AI       | Claude Opus 5.5 via the Anthropic SDK (`@anthropic-ai/sdk`) |
| Rate limit | Upstash Redis (shared), in-memory fallback                |
| Hosting  | Vercel                                                      |
| Data     | None. Stateless, no accounts, no idea text stored or logged  |

## Project structure

```
litmus/
├── api/index.ts              # Vercel serverless entry (wraps the Express app)
├── server/
│   ├── app.ts                # Express app: routes, security headers, errors
│   ├── index.ts              # Local server (also serves the built frontend)
│   ├── analyse.ts            # Claude API call + demo mode
│   ├── litmusPrompt.ts       # System prompt + zod output schema
│   ├── rateLimit.ts          # Per-IP rate limit (Upstash Redis or in-memory)
│   └── validate.ts           # Input and output validation
├── shared/
│   ├── types.ts              # API contract shared by frontend and backend
│   └── mockAnalysis.ts       # Sample result for demo mode and the preview build
├── client/
│   ├── index.html
│   └── src/
│       ├── App.tsx, main.tsx, index.css
│       ├── pages/            # Landing, Analyse
│       ├── components/       # Header, InputForm, LoadingState, ResultsPanel, ScoreRing, ...
│       └── lib/              # API client, share summary
├── test/api.test.ts          # API, validation and Claude-call tests (node:test + tsx)
├── .github/workflows/ci.yml  # Typecheck, test and build on every push and PR
├── vercel.json
└── vite.config.ts
```

## Run it locally

Requires Node.js 20 or newer.

```bash
git clone <this repo>
cd litmus
npm install
cp .env.example .env          # then put your key in ANTHROPIC_API_KEY
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001

**No API key?** Litmus runs in **demo mode** and returns a sample analysis (clearly labelled), so you can still try the whole flow.

Other scripts:

```bash
npm test          # API, validation and Claude-call tests (no API key needed)
npm run typecheck # TypeScript, strict (frontend and backend)
npm run build     # typecheck + build the frontend to client/dist
npm start         # serve API + built frontend on one port (3001)
```

## API

`POST /api/analyse`

```json
{
  "businessName": "CampusRide",
  "description": "Shared rides for Lagos university students at fixed prices.",
  "targetCustomer": "University students in Lagos who commute daily",
  "stage": "Just an idea"
}
```

`stage` is one of `Just an idea`, `Building MVP`, `Already launched`. The description can be up to 500 characters (the UI allows 300).

The response is `{ input, analysis, meta }`, where `analysis` has `verdict`, `marketOpportunity`, `topRisks[3]`, `revenueModel[2]`, `competitors[3]` and `actionPlan[4]`.

Other endpoint: `GET /api/health` returns `{ status, mode }`, where mode is `live` or `demo`. In production without an API key it returns 503 with mode `unconfigured`.

Guardrails: input validation, a 10 kB body limit, 20 analyses per IP per hour (configurable), security headers, a timeout on the Claude call, and clean error messages when Claude is unavailable, declines a request or returns an incomplete answer. Logs record only the stage and field lengths, never what the founder typed.

## Deploy to Vercel

1. Import the repo at vercel.com/new. `vercel.json` already sets the build, the function duration and security headers.
2. Add the environment variable `ANTHROPIC_API_KEY`.
3. Add Upstash Redis (Vercel Marketplace → Upstash, or set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) so the rate limit is shared by every serverless instance. Without it, each instance counts on its own.
4. Deploy, then open `/api/health` and check it says `"mode": "live"`.

Optional variables: `ANTHROPIC_MODEL` (default `claude-opus-5-5`), `ANTHROPIC_EFFORT` (default `low`), `RATE_LIMIT_PER_HOUR`, `LITMUS_MOCK=1`.

> Set a monthly spend limit for the API key in the Claude Console. The rate limit stops one person from running up the bill, not many.

## Roadmap

- Save and compare analyses (accounts and a database)
- Shareable public result links
- Follow-up questions: "dig deeper" on any card
- Pidgin and Yoruba output
- Export the analysis as a pitch-deck outline

## Disclaimer

Litmus output is AI-generated. Use it to sharpen your thinking, not as financial advice.
