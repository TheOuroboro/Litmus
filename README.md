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

- a **custom system prompt** (`server/litmusPrompt.js`) that makes Claude act as a blunt VC-grade analyst and adapt to the founder's market and stage
- a **forced tool call** (`submit_analysis`) with a strict JSON schema, so the output is always structured and renders straight into cards. There is no fragile parsing of free text.
- **server-side validation** of the response shape before anything reaches the user

Claude Code was also used to scaffold and build the app.

## Tech stack

| Layer    | Tech                                                       |
| -------- | ---------------------------------------------------------- |
| Frontend | React 18 + Vite, React Router, plain CSS variables          |
| Backend  | Node.js + Express (runs as one Vercel serverless function) |
| AI       | Anthropic Claude API (`@anthropic-ai/sdk`)                 |
| Hosting  | Vercel                                                     |
| Data     | None. Stateless MVP, no accounts, nothing stored            |

## Project structure

```
litmus/
├── api/index.js              # Vercel serverless entry (wraps the Express app)
├── server/
│   ├── app.js                # Express app: routes, rate limit, errors
│   ├── index.js              # Local server (also serves the built frontend)
│   ├── analyse.js            # Claude API call + demo mode
│   ├── litmusPrompt.js       # System prompt + JSON output schema
│   ├── validate.js           # Input and output validation
│   └── mockAnalysis.js       # Sample result for demo mode
├── client/
│   ├── index.html
│   └── src/
│       ├── App.jsx, main.jsx, index.css
│       ├── pages/            # Landing, Analyse
│       ├── components/       # Header, InputForm, LoadingState, ResultsPanel, ScoreCard, Footer
│       └── lib/              # API client, share summary
├── test/api.test.js          # API + validation tests (node:test)
├── vercel.json
└── vite.config.js
```

## Run it locally

Requires Node.js 18 or newer.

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
npm test          # API and validation tests
npm run build     # build the frontend to client/dist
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

Other endpoint: `GET /api/health` returns `{ status, mode }`, where mode is `live` or `demo`.

Guardrails: input validation, a 10 kB body limit, 20 analyses per IP per hour, and clean error messages when Claude is unavailable.

## Deploy to Vercel

1. Import the repo at vercel.com/new. `vercel.json` already sets the build.
2. Add the environment variable `ANTHROPIC_API_KEY`.
3. Deploy.

Optional variables: `ANTHROPIC_MODEL` (default `claude-sonnet-4-5`), `RATE_LIMIT_PER_HOUR`, `LITMUS_MOCK=1`.

> The rate limit is kept in memory per serverless instance. That is fine for a demo. For production, move it to a shared store such as Upstash Redis.

## Roadmap

- Save and compare analyses (accounts and a database)
- Shareable public result links
- Follow-up questions: "dig deeper" on any card
- Pidgin and Yoruba output
- Export the analysis as a pitch-deck outline

## Disclaimer

Litmus output is AI-generated. Use it to sharpen your thinking, not as financial advice.
