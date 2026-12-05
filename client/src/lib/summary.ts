import type { AnalyseResponse } from '../../../shared/types';

/** Plain-text summary of a result, used by "Share results". */
export function buildSummary({ input, analysis: a }: AnalyseResponse): string {
  return [
    `LITMUS ANALYSIS: ${input.businessName}`,
    `Score: ${a.verdict.score}/100. ${a.verdict.headline}`,
    '',
    `Market: ${a.marketOpportunity.size}`,
    '',
    'Top risks:',
    ...a.topRisks.map((r, i) => `${i + 1}. ${r.risk}`),
    '',
    'Revenue:',
    ...a.revenueModel.map((r) => `- ${r.model}: ${r.pricingSuggestion}`),
    '',
    `Competitors: ${a.competitors.map((c) => c.name).join(', ')}`,
    '',
    '30-day plan:',
    ...a.actionPlan.map((w) => `- ${w.week}`),
    '',
    'Stress-test your own idea with Litmus.',
  ].join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}
