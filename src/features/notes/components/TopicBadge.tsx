import type { NoteTopic } from '../types';

export type BadgeTone = NoteTopic | 'pass' | 'fail';

interface TopicBadgeProps {
  readonly tone: BadgeTone;
  readonly label: string;
  readonly variant?: 'surface' | 'hero';
}

export function TopicBadge({
  tone,
  label,
  variant = 'surface',
}: TopicBadgeProps) {
  const cls =
    variant === 'hero' &&
    (tone === 'research' || tone === 'systems' || tone === 'frontend')
      ? `np-badge np-badge--hero-${tone}`
      : `np-badge np-badge--${tone}`;

  return <span className={cls}>{label}</span>;
}
