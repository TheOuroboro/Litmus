import { STAGES, type AnalysisInput, type Stage } from '../shared/types.js';
import { AnalysisSchema } from './litmusPrompt.js';

export { STAGES };

export const LIMITS = {
  businessName: 60,
  description: 500,
  targetCustomer: 150,
} as const satisfies Partial<Record<keyof AnalysisInput, number>>;

const LABELS: Record<keyof AnalysisInput, string> = {
  businessName: 'Business name',
  description: 'Idea description',
  targetCustomer: 'Target customer',
  stage: 'Stage',
};

export type ValidationResult = { ok: true; data: AnalysisInput } | { ok: false; error: string };

const clean = (v: unknown): string => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');

const isStage = (v: string): v is Stage => (STAGES as readonly string[]).includes(v);

/** Validates and normalises the /api/analyse request body. */
export function validateInput(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be JSON.' };
  }

  const raw = body as Record<string, unknown>;
  const fields = {
    businessName: clean(raw.businessName),
    description: clean(raw.description),
    targetCustomer: clean(raw.targetCustomer),
    stage: clean(raw.stage),
  };

  for (const key of Object.keys(LABELS) as (keyof AnalysisInput)[]) {
    if (!fields[key]) return { ok: false, error: `${LABELS[key]} is required.` };
  }

  for (const [key, max] of Object.entries(LIMITS) as [keyof typeof LIMITS, number][]) {
    if (fields[key].length > max) {
      return { ok: false, error: `${LABELS[key]} must be ${max} characters or fewer.` };
    }
  }

  if (fields.description.length < 15) {
    return { ok: false, error: 'Describe your idea in a little more detail (at least 15 characters).' };
  }

  if (!isStage(fields.stage)) {
    return { ok: false, error: `Stage must be one of: ${STAGES.join(', ')}.` };
  }

  return { ok: true, data: { ...fields, stage: fields.stage } };
}

/** Checks that an analysis has the shape the frontend renders. */
export function isValidAnalysis(a: unknown): boolean {
  return AnalysisSchema.safeParse(a).success;
}
