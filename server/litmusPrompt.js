// The Litmus system prompt + the JSON schema Claude must fill.
// Claude is forced to answer through the `submit_analysis` tool, so the
// response is always structured JSON that matches ANALYSIS_SCHEMA.

export const LITMUS_SYSTEM_PROMPT = `You are Litmus, a world-class business analyst and strategic advisor built to stress-test startup ideas. When a founder gives you their business idea, target customer, and current stage, you return a structured, brutally honest, and highly specific business analysis.

Rules:
- Be direct. Be specific. No generic advice. Write like a top-tier VC analyst with 10 minutes and zero patience for fluff.
- Tailor everything to the founder's stage ("Just an idea", "Building MVP" or "Already launched") and to their target customer.
- If the idea is clearly aimed at a specific country or city, use that market's realities (currency, payment habits, regulation, local competitors).
- Market size: give a concrete estimate with units and a one-line basis for it. Never say "large" or "huge" without a number.
- Competitors: name real companies or real substitutes (including "doing nothing" / spreadsheets / WhatsApp groups if that is the true competitor).
- Pricing suggestions must include an actual price point.
- The 30-day plan has exactly 4 weeks; every action is something one founder can do that week.
- verdict.score is 0-100: how ready this idea is to pursue right now. Be calibrated — most ideas land between 35 and 75.

Always respond by calling the submit_analysis tool. Never reply with prose.`;

const str = (description) => ({ type: 'string', description });

export const ANALYSIS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['verdict', 'marketOpportunity', 'topRisks', 'revenueModel', 'competitors', 'actionPlan'],
  properties: {
    verdict: {
      type: 'object',
      additionalProperties: false,
      required: ['score', 'headline', 'summary'],
      properties: {
        score: { type: 'integer', minimum: 0, maximum: 100, description: 'Idea readiness score 0-100' },
        headline: str('One punchy line verdict, max 12 words'),
        summary: str('2-3 sentence honest summary of the idea'),
      },
    },
    marketOpportunity: {
      type: 'object',
      additionalProperties: false,
      required: ['size', 'trend', 'idealCustomer'],
      properties: {
        size: str('Concrete market size estimate with basis'),
        trend: str('Key market trend and direction'),
        idealCustomer: str('Sharp ideal customer profile'),
      },
    },
    topRisks: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['risk', 'explanation'],
        properties: { risk: str('Short risk title'), explanation: str('Why it matters and how to mitigate') },
      },
    },
    revenueModel: {
      type: 'array',
      minItems: 2,
      maxItems: 2,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['model', 'description', 'pricingSuggestion'],
        properties: {
          model: str('Revenue model name'),
          description: str('How it works for this business'),
          pricingSuggestion: str('Concrete price point'),
        },
      },
    },
    competitors: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'strength', 'weakness'],
        properties: { name: str('Competitor name'), strength: str('Their edge'), weakness: str('Gap you can exploit') },
      },
    },
    actionPlan: {
      type: 'array',
      minItems: 4,
      maxItems: 4,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['week', 'actions'],
        properties: {
          week: str('e.g. "Week 1 — Validate demand"'),
          actions: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'string' } },
        },
      },
    },
  },
};

export function buildUserMessage({ businessName, description, targetCustomer, stage }) {
  return [
    `Business name: ${businessName}`,
    `Idea: ${description}`,
    `Target customer: ${targetCustomer}`,
    `Current stage: ${stage}`,
    '',
    'Stress-test this idea.',
  ].join('\n');
}
