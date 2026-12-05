export const STAGES = ['Just an idea', 'Building MVP', 'Already launched'];

export const LIMITS = {
  businessName: 60,
  description: 500,
  targetCustomer: 150,
};

/**
 * Validates and normalises the /api/analyse request body.
 * Returns { ok: true, data } or { ok: false, error }.
 */
export function validateInput(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be JSON.' };
  }

  const clean = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');
  const data = {
    businessName: clean(body.businessName),
    description: clean(body.description),
    targetCustomer: clean(body.targetCustomer),
    stage: clean(body.stage),
  };

  const labels = {
    businessName: 'Business name',
    description: 'Idea description',
    targetCustomer: 'Target customer',
    stage: 'Stage',
  };

  for (const [key, label] of Object.entries(labels)) {
    if (!data[key]) return { ok: false, error: `${label} is required.` };
  }

  for (const [key, max] of Object.entries(LIMITS)) {
    if (data[key].length > max) {
      return { ok: false, error: `${labels[key]} must be ${max} characters or fewer.` };
    }
  }

  if (data.description.length < 15) {
    return { ok: false, error: 'Describe your idea in a little more detail (at least 15 characters).' };
  }

  if (!STAGES.includes(data.stage)) {
    return { ok: false, error: `Stage must be one of: ${STAGES.join(', ')}.` };
  }

  return { ok: true, data };
}

/** Checks that Claude's output has the shape the frontend renders. */
export function isValidAnalysis(a) {
  if (!a || typeof a !== 'object') return false;
  const isStr = (v) => typeof v === 'string' && v.length > 0;
  const arr = (v, n) => Array.isArray(v) && v.length >= n;
  return Boolean(
    a.verdict && Number.isFinite(Number(a.verdict.score)) && isStr(a.verdict.headline) &&
    a.marketOpportunity && isStr(a.marketOpportunity.size) && isStr(a.marketOpportunity.trend) &&
    isStr(a.marketOpportunity.idealCustomer) &&
    arr(a.topRisks, 1) && a.topRisks.every((r) => isStr(r.risk) && isStr(r.explanation)) &&
    arr(a.revenueModel, 1) && a.revenueModel.every((r) => isStr(r.model)) &&
    arr(a.competitors, 1) && a.competitors.every((c) => isStr(c.name)) &&
    arr(a.actionPlan, 1) && a.actionPlan.every((w) => isStr(w.week) && Array.isArray(w.actions))
  );
}
