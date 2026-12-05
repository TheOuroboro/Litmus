export function scoreBand(score) {
  if (score >= 70) return { label: 'Strong — go build', tone: 'good' };
  if (score >= 45) return { label: 'Promising — validate first', tone: 'mid' };
  return { label: 'Risky — rethink or pivot', tone: 'bad' };
}

/** Section card used for every block of the results dashboard. */
export default function ScoreCard({ icon, title, tone = 'cyan', index = 0, className = '', children }) {
  return (
    <section
      className={`result-card tone-${tone} ${className}`}
      style={{ animationDelay: `${index * 150}ms` }}
      aria-labelledby={`card-${index}`}
    >
      <header className="result-card-head">
        <span className="result-icon" aria-hidden="true">
          {icon}
        </span>
        <h2 id={`card-${index}`}>{title}</h2>
      </header>
      <div className="result-card-body">{children}</div>
    </section>
  );
}

export function ScoreDial({ score }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const band = scoreBand(score);
  return (
    <div className={`dial dial-${band.tone}`}>
      <svg viewBox="0 0 120 120" role="img" aria-label={`Readiness score ${score} out of 100`}>
        <circle cx="60" cy="60" r={r} className="dial-track" />
        <circle
          cx="60"
          cy="60"
          r={r}
          className="dial-value"
          strokeDasharray={c}
          strokeDashoffset={c - (c * score) / 100}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="dial-num">
        <strong>{score}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}
