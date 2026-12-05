import { useState, type ReactNode } from 'react';
import {
  CalendarDays,
  Check,
  Coins,
  Flag,
  Info,
  Minus,
  PenLine,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AnalyseResponse } from '../../../shared/types';
import ScoreRing, { scoreBand } from './ScoreRing';
import IconTile, { type Tone } from './IconTile';
import { buildSummary, copyText } from '../lib/summary';

interface Props {
  result: AnalyseResponse;
  onReset: () => void;
  onEdit: () => void;
}

export default function ResultsPanel({ result, onReset, onEdit }: Props) {
  const { input, analysis: a, meta } = result;
  const [toast, setToast] = useState('');
  const band = scoreBand(a.verdict.score);

  async function share() {
    const text = buildSummary(result);
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: `Litmus: ${input.businessName}`, text });
        return;
      } catch {
        /* cancelled or blocked: fall back to copy */
      }
    }
    const ok = await copyText(text);
    setToast(ok ? 'Summary copied to clipboard' : 'Could not copy. Please try again.');
    setTimeout(() => setToast(''), 2600);
  }

  return (
    <div className="results">
      <div className="results-top">
        <div>
          <span className="kicker">Your analysis</span>
          <h1>{input.businessName}</h1>
          <div className="meta-pills">
            <span className="pill">{input.stage}</span>
            <span className="pill pill-muted">{input.targetCustomer}</span>
          </div>
        </div>
        <div className="results-actions">
          <button className="btn btn-outline btn-sm" onClick={share}>
            <Share2 size={16} /> Share
          </button>
          <button className="btn btn-outline btn-sm" onClick={onEdit}>
            <PenLine size={16} /> Edit
          </button>
          {!meta.standalone && (
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <Printer size={16} /> Save PDF
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={onReset}>
            <RotateCcw size={16} /> New analysis
          </button>
        </div>
      </div>

      {meta.mock && (
        <div className="alert alert-info">
          <Info size={18} />
          {meta.standalone
            ? 'Preview build: this is a sample analysis. Run the full app with a Claude API key for live results.'
            : 'Demo mode: this is a sample analysis. Add ANTHROPIC_API_KEY on the server for live results.'}
        </div>
      )}

      <section className="card verdict reveal" style={{ animationDelay: '0ms' }}>
        <ScoreRing score={a.verdict.score} />
        <div className="verdict-text">
          <span className={`pill pill-${band.tone}`}>{band.label}</span>
          <h2>{a.verdict.headline}</h2>
          <p>{a.verdict.summary}</p>
        </div>
      </section>

      <div className="results-grid">
        <ResultCard icon={TrendingUp} tone="green" title="Market opportunity" index={1}>
          <dl className="kv">
            <div>
              <dt>Market size</dt>
              <dd>{a.marketOpportunity.size}</dd>
            </div>
            <div>
              <dt>Trend</dt>
              <dd>{a.marketOpportunity.trend}</dd>
            </div>
            <div>
              <dt>Ideal customer</dt>
              <dd>{a.marketOpportunity.idealCustomer}</dd>
            </div>
          </dl>
        </ResultCard>

        <ResultCard icon={ShieldAlert} tone="red" title="Top 3 risks" index={2}>
          <ol className="risks">
            {a.topRisks.map((r, i) => (
              <li key={i}>
                <span className="risk-num">{i + 1}</span>
                <div>
                  <h4>{r.risk}</h4>
                  <p>{r.explanation}</p>
                </div>
              </li>
            ))}
          </ol>
        </ResultCard>

        <ResultCard icon={Coins} tone="blue" title="Revenue model" index={3}>
          <div className="revenue">
            {a.revenueModel.map((r, i) => (
              <div className="revenue-item" key={i}>
                <div className="revenue-head">
                  <h4>{r.model}</h4>
                  <span className="price">{r.pricingSuggestion}</span>
                </div>
                <p>{r.description}</p>
              </div>
            ))}
          </div>
        </ResultCard>

        <ResultCard icon={Flag} tone="amber" title="Main competitors" index={4}>
          <div className="competitors">
            {a.competitors.map((c, i) => (
              <div className="competitor" key={i}>
                <h4>{c.name}</h4>
                <p className="pro">
                  <Plus size={14} strokeWidth={3} /> {c.strength}
                </p>
                <p className="con">
                  <Minus size={14} strokeWidth={3} /> {c.weakness}
                </p>
              </div>
            ))}
          </div>
        </ResultCard>

        <ResultCard icon={CalendarDays} tone="violet" title="30-day action plan" index={5} wide>
          <ol className="plan">
            {a.actionPlan.map((w, i) => (
              <li key={i} className="plan-week">
                <span className="plan-tag">Week {i + 1}</span>
                <h4>{w.week.replace(/^Week\s*\d+\s*[:—–-]\s*/i, '')}</h4>
                <ul>
                  {w.actions.map((act, j) => (
                    <li key={j}>
                      <Check size={14} strokeWidth={3} /> {act}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </ResultCard>
      </div>

      <div className={`toast ${toast ? 'is-on' : ''}`} role="status">
        <Check size={16} /> {toast}
      </div>
    </div>
  );
}

function ResultCard({
  icon,
  tone,
  title,
  index,
  wide,
  children,
}: {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  index: number;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`card result-card reveal ${wide ? 'is-wide' : ''}`} style={{ animationDelay: `${index * 120}ms` }}>
      <header className="result-head">
        <IconTile icon={icon} tone={tone} size={18} />
        <h3>{title}</h3>
      </header>
      {children}
    </section>
  );
}
