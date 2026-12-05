import type { LucideIcon } from 'lucide-react';

export type Tone = 'brand' | 'blue' | 'green' | 'red' | 'amber' | 'violet';

export default function IconTile({ icon: Icon, tone, size = 20 }: { icon: LucideIcon; tone: Tone; size?: number }) {
  return (
    <span className={`icon-tile icon-tile-lg tile-${tone}`} aria-hidden="true">
      <Icon size={size} />
    </span>
  );
}
