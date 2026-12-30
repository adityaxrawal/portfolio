import type { GateItem } from '../../types';
import { TopicBadge } from '../TopicBadge';

interface GateGridBlockProps {
  readonly label: string;
  readonly items: readonly GateItem[];
}

export function GateGridBlock({ label, items }: GateGridBlockProps) {
  return (
    <div className="np-gate-grid" aria-label={label}>
      {items.map((gate) => (
        <div
          key={gate.name}
          className={`np-gate-card${gate.status === 'pass' ? ' np-gate-card--pass' : ''}`}
        >
          <div className="np-gate-head">
            <span className="np-gate-name">{gate.name}</span>
            <TopicBadge tone={gate.status} label={gate.status.toUpperCase()} />
          </div>
          <p className="np-gate-val">{gate.value}</p>
          <p className="np-gate-req">{gate.requirement}</p>
        </div>
      ))}
    </div>
  );
}
