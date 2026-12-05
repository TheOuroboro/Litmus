import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { AnalyseResponse, AnalysisInput } from '../../../shared/types';
import InputForm, { type FormValues } from '../components/InputForm';
import LoadingState from '../components/LoadingState';
import ResultsPanel from '../components/ResultsPanel';
import { analyseIdea } from '../lib/api';

type Status = 'form' | 'loading' | 'done';

const STORE_KEY = 'litmus:last';
const EMPTY: FormValues = { businessName: '', description: '', targetCustomer: '', stage: '' };

function load(): AnalyseResponse | null {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as AnalyseResponse) : null;
  } catch {
    return null;
  }
}

function save(v: AnalyseResponse | null) {
  try {
    if (v) sessionStorage.setItem(STORE_KEY, JSON.stringify(v));
    else sessionStorage.removeItem(STORE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export default function Analyse() {
  const [saved] = useState(load);
  const [values, setValues] = useState<FormValues>(saved?.input ?? EMPTY);
  const [status, setStatus] = useState<Status>(saved ? 'done' : 'form');
  const [result, setResult] = useState<AnalyseResponse | null>(saved);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [status]);

  async function handleSubmit(input: AnalysisInput) {
    setError('');
    setStatus('loading');
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const data = await analyseIdea(input, controller.signal);
      setResult(data);
      save(data);
      setStatus('done');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError((err as Error).message);
      setStatus('form');
    }
  }

  function handleReset() {
    save(null);
    setResult(null);
    setValues(EMPTY);
    setStatus('form');
  }

  const step = status === 'form' ? 0 : status === 'loading' ? 1 : 2;

  return (
    <div className={`analyse ${status === 'done' ? 'is-wide' : ''}`}>
      <Stepper current={step} />
      {status === 'form' && <InputForm values={values} onChange={setValues} onSubmit={handleSubmit} error={error} />}
      {status === 'loading' && <LoadingState businessName={values.businessName} />}
      {status === 'done' && result && (
        <ResultsPanel result={result} onReset={handleReset} onEdit={() => setStatus('form')} />
      )}
    </div>
  );
}

function Stepper({ current }: { current: number }) {
  const labels = ['Describe', 'Analyse', 'Results'];
  return (
    <ol className="stepper" aria-label="Progress">
      {labels.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : '';
        return (
          <li key={label} className={state} aria-current={i === current ? 'step' : undefined}>
            <span className="stepper-dot">{i < current ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
            <span className="stepper-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
