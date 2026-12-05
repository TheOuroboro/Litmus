import type { Analysis, AnalysisInput } from './types.js';

/** Sample analysis for demo mode (no API key) and the standalone preview build. */
export function mockAnalysis({ businessName, targetCustomer, stage }: AnalysisInput): Analysis {
  return {
    verdict: {
      score: 62,
      headline: 'Real pain, crowded field. Win on focus, not features.',
      summary: `${businessName} targets a genuine problem for ${targetCustomer.toLowerCase()}. It is viable at the "${stage}" stage, but differentiation is thin and distribution will decide whether it lives. Prove people will pay before writing more code.`,
    },
    marketOpportunity: {
      size: 'Roughly $40–60M serviceable market in Nigeria alone, based on ~2M students and young founders spending about $25 a year on tools in this category.',
      trend: 'Growing ~15% a year as smartphone and data costs fall and more students start side businesses while in school.',
      idealCustomer: `${targetCustomer} who already spend money or time solving this problem manually and feel the pain every week.`,
    },
    topRisks: [
      { risk: 'Weak willingness to pay', explanation: 'Students love free tools but rarely pay. Test a paid tier within the first two weeks, even at a tiny price.' },
      { risk: 'Easy to copy', explanation: 'Nothing technical stops a competitor cloning the core feature. Your moat has to be community, data or distribution.' },
      { risk: 'Single-channel distribution', explanation: 'Relying on one channel such as WhatsApp groups is fragile. Build at least two acquisition channels early.' },
    ],
    revenueModel: [
      { model: 'Freemium subscription', description: 'Free core usage, with a paid tier for advanced features and saved history.', pricingSuggestion: '₦1,500/month or ₦12,000/year' },
      { model: 'Institution licences', description: 'Sell bulk access to universities, incubators and student clubs.', pricingSuggestion: '₦250,000 per institution per semester' },
    ],
    competitors: [
      { name: 'ChatGPT and general AI chat', strength: 'Free, familiar and flexible', weakness: 'Unstructured output that needs prompting skill' },
      { name: 'Consultants and mentors', strength: 'Trusted and personal', weakness: 'Slow, expensive and hard to reach' },
      { name: 'Doing nothing', strength: 'Costs nothing today', weakness: 'Founders keep losing months on weak ideas' },
    ],
    actionPlan: [
      { week: 'Week 1: Validate the pain', actions: ['Interview 15 target customers', 'Write down their exact words about the problem', 'Find 3 people already paying for a workaround'] },
      { week: 'Week 2: Smoke test', actions: ['Launch a one-page site with a waitlist', 'Post in 5 relevant communities', 'Aim for 100 sign-ups'] },
      { week: 'Week 3: Concierge MVP', actions: ['Deliver the service by hand to 10 users', 'Charge at least 3 of them', 'Measure time to value'] },
      { week: 'Week 4: Decide', actions: ['Review retention and payments', 'Double down on the one channel that worked', 'Make a go, pivot or stop call with your team'] },
    ],
  };
}
