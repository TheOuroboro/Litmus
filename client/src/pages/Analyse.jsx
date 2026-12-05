import { useEffect, useRef, useState } from 'react';
import InputForm from '../components/InputForm.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ResultsPanel from '../components/ResultsPanel.jsx';
import { analyseIdea } from '../lib/api.js';

const STORE_KEY = 'litmus:last';
const EMPTY = { businessName: '', description: '', targetCustomer: '', stage: '' };

function load() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE_KEY)) || null;
  } catch {
    return null;
  }
}
function save(v) {
  try {
    if (v) sessionStorage.setItem(STORE_KEY, JSON.stringify(v));
    else sessionStorage.removeItem(STORE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export default function Analyse() {
  const saved = load();
  const [values, setValues] = useState(saved?.input || EMPTY);
  const [status, setStatus] = useState(saved ? 'done' : 'idle'); // idle | loading | done
  const [result, setResult] = useState(saved);
  const [error, setError] = useState('');
  const abortRef = useRef(null);
  const topRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [status]);

  async function handleSubmit(input) {
    setError('');
    setStatus('loading');
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const data = await analyseIdea(input, { signal: controller.signal });
      setResult(data);
      save(data);
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
      setStatus('idle');
    }
  }

  function handleReset() {
    save(null);
    setResult(null);
    setValues(EMPTY);
    setStatus('idle');
  }

  function handleEdit() {
    setStatus('idle');
  }

  return (
    <div className="analyse" ref={topRef}>
      <Steps current={status === 'idle' ? 0 : status === 'loading' ? 1 : 2} />

      {status === 'idle' && (
        <InputForm values={values} onChange={setValues} onSubmit={handleSubmit} error={error} />
      )}
      {status === 'loading' && <LoadingState businessName={values.businessName} />}
      {status === 'done' && result && (
        <ResultsPanel result={result} onReset={handleReset} onEdit={handleEdit} />
      )}
    </div>
  );
}

function Steps({ current }) {
  const labels = ['Describe', 'Analyse', 'Results'];
  return (
    <ol className="stepper" aria-label="Progress">
      {labels.map((l, i) => (
        <li key={l} className={i === current ? 'active' : i < current ? 'done' : ''} aria-current={i === current ? 'step' : undefined}>
          <span className="stepper-n">{i < current ? '✓' : `0${i + 1}`}</span>
          <span>{l}</span>
        </li>
      ))}
    </ol>
  );
}
