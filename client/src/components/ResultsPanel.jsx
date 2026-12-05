import { useState } from 'react';
import ScoreCard, { ScoreDial, scoreBand } from './ScoreCard.jsx';
import { buildSummary, copyText } from '../lib/summary.js';

export default function ResultsPanel({ result, onReset, onEdit }) {
  const { input, analysis: a, meta } = result;
  const [copied, setCopied] = useState('');
  const band = scoreBand(a.verdict.score);

  async function share() {
    const text = buildSummary(result);
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: `Litmus — ${input.businessName}`, text });
        return;
      } catch {
        /* cancelled — fall through to copy */
      }
    }
    const ok = await copyText(text);
    setCopied(ok ? 'Copied to clipboard ✓' : 'Could not copy — select and copy manually');
    setTimeout(() => setCopied(''), 2500);
  }

  return (
    <div className="results">
      {meta?.mock && (
        <div className="alert alert-info">
          {meta.standalone
            ? 'Preview build: this shows a sample analysis. Run the full app with a Claude API key for live results.'
            : <>Demo mode — this is a sample analysis. Add an <code>ANTHROPIC_API_KEY</code> on the server for live results.</>}
        </div>
      )}

      <section className="verdict result-card tone-cyan" style={{ animationDelay: '0ms' }}>
        <ScoreDial score={a.verdict.score} />
        <div className="verdict-text">
          <p className="eyebrow">
            {input.businessName} · {input.stage}
          </p>
          <h1>{a.verdict.headline}</h1>
          <p>{a.verdict.summary}</p>
          <span className={`badge badge-${band.tone}`}>{band.label}</span>
        </div>
      </section>

      <div className="results-grid">
        <ScoreCard icon="🟢" title="Market Opportunity" index={1}>
          <dl className="kv">
            <dt>Market size</dt>
            <dd>{a.marketOpportunity.size}</dd>
            <dt>Trend</dt>
            <dd>{a.marketOpportunity.trend}</dd>
            <dt>Ideal customer</dt>
            <dd>{a.marketOpportunity.idealCustomer}</dd>
          </dl>
        </ScoreCard>

        <ScoreCard icon="🔴" title="Top 3 Risks" tone="red" index={2}>
          <ol className="risks">
            {a.topRisks.map((r, i) => (
              <li key={i}>
                <span className="risk-n">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{r.risk}</h3>
                  <p>{r.explanation}</p>
                </div>
              </li>
            ))}
          </ol>
        </ScoreCard>

        <ScoreCard icon="💰" title="Revenue Model" index={3}>
          <div className="revenue">
            {a.revenueModel.map((r, i) => (
              <div className="revenue-item" key={i}>
                <h3>{r.model}</h3>
                <p>{r.description}</p>
                <span className="price">{r.pricingSuggestion}</span>
              </div>
            ))}
          </div>
        </ScoreCard>

        <ScoreCard icon="🏁" title="Main Competitors" index={4}>
          <div className="competitors">
            {a.competitors.map((c, i) => (
              <div className="competitor" key={i}>
                <h3>{c.name}</h3>
                <p>
                  <span className="tag tag-good">+</span> {c.strength}
                </p>
                <p>
                  <span className="tag tag-bad">−</span> {c.weakness}
                </p>
              </div>
            ))}
          </div>
        </ScoreCard>

        <ScoreCard icon="📅" title="30-Day Action Plan" index={5} className="span-2">
          <ol className="timeline">
            {a.actionPlan.map((w, i) => (
              <li key={i}>
                <span className="timeline-dot" aria-hidden="true" />
                <h3>{w.week}</h3>
                <ul>
                  {w.actions.map((act, j) => (
                    <li key={j}>{act}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </ScoreCard>
      </div>

      <div className="results-actions">
        <button className="btn btn-primary" onClick={onReset}>
          Run Another Analysis
        </button>
        <button className="btn btn-ghost" onClick={share}>
          Share Results
        </button>
        <button className="btn btn-ghost" onClick={onEdit}>
          Edit inputs
        </button>
        {!meta?.standalone && (
          <button className="btn btn-ghost" onClick={() => window.print()}>
            Save as PDF
          </button>
        )}
        <span className="copied" role="status">
          {copied}
        </span>
      </div>
    </div>
  );
}
