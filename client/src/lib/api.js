import { mockAnalysis } from '../../../server/mockAnalysis.js';

export async function analyseIdea(input, { signal } = {}) {
  if (__LITMUS_DEMO__) {
    await new Promise((r) => setTimeout(r, 3500));
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    return { input, analysis: mockAnalysis(input), meta: { model: 'demo', mock: true, standalone: true } };
  }

  let res;
  try {
    res = await fetch('/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Could not reach the Litmus server. Check your connection and try again.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status}). Please try again.`);
  }
  return data;
}
