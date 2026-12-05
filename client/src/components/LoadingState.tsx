import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { LogoMark } from './Logo';

const STEPS = [
  'Reading the market',
  'Identifying your risks',
  'Scouting competitors',
  'Modelling revenue',
  'Building your 30-day plan',
];

export default function LoadingState({ businessName }: { businessName: string }) {
  const [i, setI] = useState(0);
  const [progress, setProgress] = useState(6);

  useEffect(() => {
    const step = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 2400);
    // Eases toward 95%; the real response replaces this view.
    const bar = setInterval(() => setProgress((p) => (p < 95 ? p + (95 - p) * 0.05 : p)), 250);
    return () => {
      clearInterval(step);
      clearInterval(bar);
    };
  }, []);

  return (
    <div className="panel loading" role="status" aria-live="polite">
      <div className="loading-mark">
        <span className="orbit" aria-hidden="true" />
        <LogoMark size={40} />
      </div>
      <h1>Analysing {businessName || 'your idea'}</h1>
      <p className="loading-sub">{STEPS[i]}…</p>

      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <ul className="loading-steps">
        {STEPS.map((s, n) => {
          const state = n < i ? 'done' : n === i ? 'active' : '';
          return (
            <li key={s} className={state}>
              <span className="ls-icon" aria-hidden="true">
                {n < i ? <Check size={14} strokeWidth={3} /> : n === i ? <Loader2 size={14} className="spin" /> : null}
              </span>
              {s}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
