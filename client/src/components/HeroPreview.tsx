import { CalendarDays, Coins, Flag, ShieldAlert, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import ScoreRing from './ScoreRing';

const CHIPS: { label: string; icon: LucideIcon; tone: string; pos: string }[] = [
  { label: 'Market size', icon: TrendingUp, tone: 'green', pos: 'c1' },
  { label: 'Top risks', icon: ShieldAlert, tone: 'red', pos: 'c2' },
  { label: 'Competitors', icon: Flag, tone: 'amber', pos: 'c3' },
  { label: 'Revenue model', icon: Coins, tone: 'blue', pos: 'c4' },
  { label: '30-day plan', icon: CalendarDays, tone: 'violet', pos: 'c5' },
];

/** Product preview in the hero: a mini results window with floating section chips. */
export default function HeroPreview() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="window">
        <div className="window-bar">
          <span />
          <span />
          <span />
          <em>litmus.app/analyse</em>
        </div>
        <div className="window-body">
          <div className="mini-verdict">
            <ScoreRing score={72} size={96} stroke={9} />
            <div>
              <small>CampusRide · Just an idea</small>
              <strong>Real demand. Win on trust and price.</strong>
              <span className="pill pill-good">Strong: go build</span>
            </div>
          </div>
          <div className="mini-grid">
            <div className="mini-card">
              <small>Market size</small>
              <b>₦18B</b>
              <i className="bar">
                <i style={{ width: '72%' }} />
              </i>
            </div>
            <div className="mini-card">
              <small>Biggest risk</small>
              <b className="t-red">Driver supply</b>
              <i className="bar bar-red">
                <i style={{ width: '58%' }} />
              </i>
            </div>
            <div className="mini-card wide">
              <small>Week 1</small>
              <b>Interview 15 students at UNILAG gate</b>
            </div>
          </div>
        </div>
      </div>

      {CHIPS.map(({ label, icon: Icon, tone, pos }) => (
        <div key={label} className={`chip float ${pos}`}>
          <span className={`icon-tile tile-${tone}`}>
            <Icon size={16} />
          </span>
          {label}
        </div>
      ))}
    </div>
  );
}
