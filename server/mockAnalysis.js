// Sample analysis returned when no ANTHROPIC_API_KEY is set (or LITMUS_MOCK=1).
// Useful for frontend work and as a fallback demo. Clearly labelled "Demo mode" in the UI.

export function mockAnalysis({ businessName, targetCustomer, stage }) {
  return {
    verdict: {
      score: 62,
      headline: 'Real pain, crowded field — win on focus, not features.',
      summary: `${businessName} targets a genuine problem for ${targetCustomer}. The idea is viable at the "${stage}" stage, but differentiation is thin and distribution will decide whether it lives. Prove people will pay before writing more code.`,
    },
    marketOpportunity: {
      size: 'Roughly $40–60M serviceable market in Nigeria alone, based on ~2M students and young founders spending an average of $25/year on tools in this category.',
      trend: 'Growing ~15% yearly as smartphone and data costs fall and students increasingly start side businesses during school.',
      idealCustomer: `${targetCustomer} who already spend money or time solving this problem manually and feel the pain every week.`,
    },
    topRisks: [
      { risk: 'Weak willingness to pay', explanation: 'Students love free tools but rarely pay. Test a paid tier within the first 2 weeks, even at a tiny price.' },
      { risk: 'Easy to copy', explanation: 'Nothing technical stops a competitor cloning the core feature. Your moat must be community, data or distribution.' },
      { risk: 'Distribution dependency', explanation: 'Relying on one channel (e.g. WhatsApp groups) is fragile. Build at least two acquisition channels early.' },
    ],
    revenueModel: [
      { model: 'Freemium subscription', description: 'Free core usage, paid tier for advanced features and history.', pricingSuggestion: '₦1,500/month or ₦12,000/year' },
      { model: 'B2B licences', description: 'Sell bulk access to universities, incubators and student clubs.', pricingSuggestion: '₦250,000 per institution per semester' },
    ],
    competitors: [
      { name: 'ChatGPT / general AI chat', strength: 'Free, familiar, flexible', weakness: 'Unstructured output, needs prompting skill' },
      { name: 'Local consultants & mentors', strength: 'Trusted, personalised', weakness: 'Slow, expensive, hard to reach' },
      { name: 'Doing nothing', strength: 'Zero cost', weakness: 'Founders keep wasting months on bad ideas' },
    ],
    actionPlan: [
      { week: 'Week 1 — Validate the pain', actions: ['Interview 15 target customers', 'Log their exact words about the problem', 'Find 3 people who already pay for a workaround'] },
      { week: 'Week 2 — Smoke test', actions: ['Launch a one-page landing site with a waitlist', 'Post in 5 relevant communities', 'Aim for 100 sign-ups'] },
      { week: 'Week 3 — Concierge MVP', actions: ['Deliver the service manually to 10 users', 'Charge at least 3 of them', 'Measure time-to-value'] },
      { week: 'Week 4 — Decide', actions: ['Review retention and payments', 'Pick one channel that worked', 'Go / pivot / kill decision with your team'] },
    ],
  };
}
