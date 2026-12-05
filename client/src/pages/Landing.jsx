import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: '🟢', title: 'Market Opportunity', body: 'A concrete size estimate, the trend that matters and your sharpest ideal customer.' },
  { icon: '🔴', title: 'Top 3 Risks', body: 'The things most likely to kill your idea — and how to get ahead of them.' },
  { icon: '💰', title: 'Revenue Model', body: 'Two ways to make money with real price points, not vague "monetise later".' },
  { icon: '🏁', title: 'Main Competitors', body: 'Who you are really up against, where they are strong and where they are exposed.' },
  { icon: '📅', title: '30-Day Action Plan', body: 'Week-by-week moves one founder can actually do, starting Monday.' },
  { icon: '⚡', title: 'Readiness Score', body: 'A single honest 0–100 verdict on whether to go, pivot or kill.' },
];

const STEPS = [
  { n: '01', title: 'Describe', body: 'Name, idea, customer and stage. Four fields. No prompting skills needed.' },
  { n: '02', title: 'Stress-test', body: 'Claude runs your idea through a fixed analytical framework.' },
  { n: '03', title: 'Act', body: 'Get a structured report you can share with your team or mentor.' },
];

export default function Landing() {
  return (
    <div className="landing">
      <section className="hero">
        <p className="eyebrow">AI business analysis · powered by Claude</p>
        <h1 className="hero-title">
          Stress-test your business idea in <span className="accent">30 seconds.</span>
        </h1>
        <p className="hero-sub">
          Litmus gives you a full business analysis — market size, risks, competitors, revenue model, and a 30-day
          action plan. Free. Instant. Brutal.
        </p>
        <div className="hero-cta">
          <Link to="/analyse" className="btn btn-primary btn-lg">
            Analyse My Idea →
          </Link>
          <a href="#how" className="btn btn-ghost btn-lg">
            How it works
          </a>
        </div>

        <dl className="stats">
          <div>
            <dt>&lt;30s</dt>
            <dd>per analysis</dd>
          </div>
          <div>
            <dt>5</dt>
            <dd>analysis sections</dd>
          </div>
          <div>
            <dt>₦0</dt>
            <dd>cost to founders</dd>
          </div>
        </dl>
      </section>

      <section className="section" id="how">
        <h2 className="section-title">How it works</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="step" key={s.n}>
              <span className="step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">What you get</h2>
        <div className="features">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <span className="feature-icon" aria-hidden="true">
                {f.icon}
              </span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section cta-band">
        <h2>Before you spend months building it, spend 30 seconds testing it.</h2>
        <Link to="/analyse" className="btn btn-primary btn-lg">
          Run the test →
        </Link>
      </section>
    </div>
  );
}
