/** Plain-text summary of a result, used by "Share Results". */
export function buildSummary({ input, analysis }) {
  const a = analysis;
  const lines = [
    `LITMUS ANALYSIS — ${input.businessName}`,
    `Score: ${a.verdict.score}/100 — ${a.verdict.headline}`,
    '',
    `MARKET: ${a.marketOpportunity.size}`,
    '',
    'TOP RISKS:',
    ...a.topRisks.map((r, i) => `${i + 1}. ${r.risk}`),
    '',
    'REVENUE:',
    ...a.revenueModel.map((r) => `• ${r.model} — ${r.pricingSuggestion}`),
    '',
    'COMPETITORS: ' + a.competitors.map((c) => c.name).join(', '),
    '',
    '30-DAY PLAN:',
    ...a.actionPlan.map((w) => `• ${w.week}`),
    '',
    `Stress-test your own idea: ${typeof window !== 'undefined' ? window.location.origin : ''}`,
  ];
  return lines.join('\n');
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / insecure contexts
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
