import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Coins,
  Flag,
  Gauge,
  GraduationCap,
  Lightbulb,
  PenLine,
  Rocket,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import HeroPreview from '../components/HeroPreview';
import IconTile, { type Tone } from '../components/IconTile';

interface Item {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  body: string;
}

const STEPS: Item[] = [
  { icon: PenLine, tone: 'blue', title: 'Describe your idea', body: 'Four quick fields: name, idea, customer and stage. No prompting skills needed.' },
  { icon: Sparkles, tone: 'violet', title: 'Claude stress-tests it', body: 'Your idea runs through a fixed analytical framework, the same way every time.' },
  { icon: CheckCircle2, tone: 'green', title: 'Act on the results', body: 'Get a clear report with a score and a week-by-week plan you can start on Monday.' },
];

const FEATURES: Item[] = [
  { icon: TrendingUp, tone: 'green', title: 'Market opportunity', body: 'A concrete size estimate, the trend that matters and your sharpest ideal customer.' },
  { icon: ShieldAlert, tone: 'red', title: 'Top 3 risks', body: 'The things most likely to kill your idea, and how to get ahead of each one.' },
  { icon: Coins, tone: 'blue', title: 'Revenue model', body: 'Two ways to make money, with real price points instead of "monetise later".' },
  { icon: Flag, tone: 'amber', title: 'Main competitors', body: 'Who you are really up against, where they are strong and where they are exposed.' },
  { icon: CalendarDays, tone: 'violet', title: '30-day action plan', body: 'Week-by-week moves one founder can actually do, starting this week.' },
  { icon: Gauge, tone: 'brand', title: 'Readiness score', body: 'One honest 0–100 verdict on whether to build, validate further or pivot.' },
];

const AUDIENCE: Item[] = [
  { icon: GraduationCap, tone: 'blue', title: 'Student entrepreneurs', body: 'Test the idea before exam season eats the time you would spend building it.' },
  { icon: Rocket, tone: 'red', title: 'First-time founders', body: 'Get the questions an investor would ask, before you are in the room.' },
  { icon: Wrench, tone: 'amber', title: 'Side-project builders', body: 'Decide in 30 seconds whether this weekend project deserves your next three months.' },
];

const FAQS = [
  { q: 'Is Litmus really free?', a: 'Yes. There is no sign-up and no payment. Each person can run up to 20 analyses an hour.' },
  { q: 'Where does the analysis come from?', a: 'Every report is written by Claude, Anthropic’s AI model, following a fixed framework: market, risks, revenue, competitors and a 30-day plan.' },
  { q: 'Do you store my idea?', a: 'No. Litmus has no database. Your idea is sent to Claude to write the report and is not saved by us.' },
  { q: 'How accurate is it?', a: 'Treat it like advice from a sharp analyst who has ten minutes: great for finding blind spots, not a replacement for talking to real customers. Market figures are estimates.' },
  { q: 'Does it understand the Nigerian market?', a: 'Yes. If your idea targets a specific country or city, Litmus uses that market’s realities, such as currency, payment habits and local competitors.' },
];

export default function Landing() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="badge">
              <Sparkles size={14} /> Built with Claude
            </span>
            <h1>
              Stress-test your business idea in{' '}
              <span className="underline">
                30 seconds.
                <svg viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M3 11C70 4 190 2 297 8" />
                </svg>
              </span>
            </h1>
            <p className="lead">
              Litmus gives you a full business analysis: market size, risks, competitors, revenue model and a 30-day
              action plan. Free. Instant. Honest.
            </p>
            <div className="hero-cta">
              <Link to="/analyse" className="btn btn-primary btn-lg">
                Analyse my idea <ArrowRight size={18} />
              </Link>
              <a href="#how" className="btn btn-outline btn-lg">
                See how it works
              </a>
            </div>
            <ul className="trust">
              <li>
                <CheckCircle2 size={16} /> Free
              </li>
              <li>
                <CheckCircle2 size={16} /> No sign-up
              </li>
              <li>
                <CheckCircle2 size={16} /> Results in under 30s
              </li>
            </ul>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="band" id="how">
        <div className="container">
          <SectionHead
            kicker="How it works"
            title="From idea to honest feedback in three steps"
            sub="No consultant, no waiting for a mentor to reply. Just a clear answer you can act on."
          />
          <div className="grid-3">
            {STEPS.map((s, i) => (
              <article className="card step-card" key={s.title}>
                <span className="step-num">Step {i + 1}</span>
                <IconTile icon={s.icon} tone={s.tone} />
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-soft" id="features">
        <div className="container">
          <SectionHead
            kicker="What you get"
            title="Everything an investor would ask, answered up front"
            sub="Six structured sections, written for your idea, your market and your stage."
          />
          <div className="grid-3">
            {FEATURES.map((f) => (
              <article className="card feature-card" key={f.title}>
                <IconTile icon={f.icon} tone={f.tone} />
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="who">
        <div className="container">
          <SectionHead
            kicker="Who it's for"
            title="Built for people with more ideas than time"
            sub="Most founders spend weeks building before anyone tells them whether the idea makes sense. Litmus flips that."
          />
          <div className="grid-3">
            {AUDIENCE.map((a) => (
              <article className="card audience-card" key={a.title}>
                <IconTile icon={a.icon} tone={a.tone} />
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-soft" id="faq">
        <div className="container faq-wrap">
          <SectionHead kicker="FAQs" title="Questions founders ask" align="left" />
          <div className="faq">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <div className="cta-panel">
            <Lightbulb size={28} />
            <h2>Before you spend months building it, spend 30 seconds testing it.</h2>
            <Link to="/analyse" className="btn btn-light btn-lg">
              Analyse my idea <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({
  kicker,
  title,
  sub,
  align = 'center',
}: {
  kicker: string;
  title: string;
  sub?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={`section-head ${align === 'left' ? 'is-left' : ''}`}>
      <span className="kicker">{kicker}</span>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

