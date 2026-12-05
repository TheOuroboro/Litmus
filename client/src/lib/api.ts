import type { AnalyseResponse, AnalysisInput } from '../../../shared/types';
import { mockAnalysis } from '../../../shared/mockAnalysis';

export async function analyseIdea(input: AnalysisInput, signal?: AbortSignal): Promise<AnalyseResponse> {
  if (__LITMUS_DEMO__) {
    await new Promise((r) => setTimeout(r, 4000));
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    return { input, analysis: mockAnalysis(input), meta: { model: 'demo', mock: true, standalone: true } };
  }

  let res: Response;
  try {
    res = await fetch('/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new Error('Could not reach the Litmus server. Check your connection and try again.');
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error;
    throw new Error(message || `Request failed (${res.status}). Please try again.`);
  }
  return data as AnalyseResponse;
}
