import { useEffect, useState } from 'react';

const MESSAGES = [
  'Reading the market...',
  'Identifying your risks...',
  'Scouting competitors...',
  'Modelling revenue...',
  'Building your 30-day plan...',
];

export default function LoadingState({ businessName }) {
  const [i, setI] = useState(0);
  const [progress, setProgress] = useState(4);

  useEffect(() => {
    const msg = setInterval(() => setI((n) => (n + 1) % MESSAGES.length), 2200);
    // Eases toward 95% — the real finish snaps the view to results.
    const bar = setInterval(() => setProgress((p) => (p < 95 ? p + (95 - p) * 0.06 : p)), 300);
    return () => {
      clearInterval(msg);
      clearInterval(bar);
    };
  }, []);

  return (
    <div className="card loading" role="status" aria-live="polite">
      <div className="pulse-ring" aria-hidden="true">
        <span>L</span>
      </div>
      <p className="eyebrow">Analysing {businessName || 'your idea'}</p>
      <p className="loading-msg" key={i}>
        {MESSAGES[i]}
      </p>
      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <ul className="loading-list" aria-hidden="true">
        {MESSAGES.map((m, n) => (
          <li key={m} className={n < i ? 'done' : n === i ? 'active' : ''}>
            <span className="dot" /> {m.replace('...', '')}
          </li>
        ))}
      </ul>
    </div>
  );
}
