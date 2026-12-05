// The Litmus system prompt + the schema Claude's answer must match.
// Claude replies through structured outputs (`output_config.format`), so the
// response is always JSON that matches AnalysisSchema. The SDK sends the parts
// of the schema the API supports and checks the rest (exact array lengths)
// when it parses the reply.

import { z } from 'zod';
import type { Analysis, AnalysisInput } from '../shared/types.js';

export const LITMUS_SYSTEM_PROMPT = `You are Litmus, a world-class business analyst and strategic advisor built to stress-test startup ideas. When a founder gives you their business idea, target customer, and current stage, you return a structured, brutally honest, and highly specific business analysis.

Rules:
- Be direct. Be specific. No generic advice. Write like a top-tier VC analyst with 10 minutes and zero patience for fluff.
- Tailor everything to the founder's stage ("Just an idea", "Building MVP" or "Already launched") and to their target customer.
- If the idea is clearly aimed at a specific country or city, use that market's realities (currency, payment habits, regulation, local competitors).
- Market size: give a concrete estimate with units and a one-line basis for it. Never say "large" or "huge" without a number.
- Competitors: name real companies or real substitutes (including "doing nothing" / spreadsheets / WhatsApp groups if that is the true competitor).
- Pricing suggestions must include an actual price point.
- Give exactly 3 risks, 2 revenue models and 3 competitors.
- The 30-day plan has exactly 4 weeks with 2 to 4 actions each; every action is something one founder can do that week.
- verdict.score is an integer from 0 to 100: how ready this idea is to pursue right now. Be calibrated — most ideas land between 35 and 75.`;

const str = (description: string) => z.string().min(1).describe(description);

export const AnalysisSchema = z.object({
  verdict: z.object({
    score: z.number().describe('Idea readiness score, an integer from 0 to 100'),
    headline: str('One punchy line verdict, max 12 words'),
    summary: str('2-3 sentence honest summary of the idea'),
  }),
  marketOpportunity: z.object({
    size: str('Concrete market size estimate with basis'),
    trend: str('Key market trend and direction'),
    idealCustomer: str('Sharp ideal customer profile'),
  }),
  topRisks: z
    .array(z.object({ risk: str('Short risk title'), explanation: str('Why it matters and how to mitigate') }))
    .length(3)
    .describe('Exactly 3 risks'),
  revenueModel: z
    .array(
      z.object({
        model: str('Revenue model name'),
        description: str('How it works for this business'),
        pricingSuggestion: str('Concrete price point'),
      }),
    )
    .length(2)
    .describe('Exactly 2 revenue models'),
  competitors: z
    .array(z.object({ name: str('Competitor name'), strength: str('Their edge'), weakness: str('Gap you can exploit') }))
    .length(3)
    .describe('Exactly 3 competitors'),
  actionPlan: z
    .array(
      z.object({
        week: str('e.g. "Week 1 — Validate demand"'),
        actions: z.array(z.string().min(1)).min(2).max(4).describe('2 to 4 actions'),
      }),
    )
    .length(4)
    .describe('Exactly 4 weeks'),
});

// Compile-time guard: the runtime schema and the shared API types must describe
// exactly the same shape. If either side changes alone, `npm run typecheck` fails.
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const schemaMatchesTypes: Equals<z.infer<typeof AnalysisSchema>, Analysis> = true;
void schemaMatchesTypes;

export function buildUserMessage({ businessName, description, targetCustomer, stage }: AnalysisInput): string {
  return [
    `Business name: ${businessName}`,
    `Idea: ${description}`,
    `Target customer: ${targetCustomer}`,
    `Current stage: ${stage}`,
    '',
    'Stress-test this idea.',
  ].join('\n');
}
