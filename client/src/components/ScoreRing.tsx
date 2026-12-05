export type Band = { label: string; tone: 'good' | 'mid' | 'bad' };

export function scoreBand(score: number): Band {
  if (score >= 70) return { label: 'Strong: go build', tone: 'good' };
  if (score >= 45) return { label: 'Promising: validate first', tone: 'mid' };
  return { label: 'Risky: rethink or pivot', tone: 'bad' };
}

interface Props {
  score: number;
  size?: number;
  stroke?: number;
}

export default function ScoreRing({ score, size = 132, stroke = 10 }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const { tone } = scoreBand(score);
  return (
    <div className={`ring ring-${tone}`} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Readiness score ${score} out of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="ring-value"
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c - (c * score) / 100}
          style={{ ['--c' as string]: c }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-num">
        <strong style={{ fontSize: size * 0.28 }}>{score}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}
