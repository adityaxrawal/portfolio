import type { PillarItem } from '../../types';

interface PillarGridBlockProps {
  readonly items: readonly PillarItem[];
}

export function PillarGridBlock({ items }: PillarGridBlockProps) {
  return (
    <div className="np-pillar-grid">
      {items.map((item) => (
        <div key={item.title} className="np-pillar-card">
          <h3>{item.title}</h3>
          <p>{item.body}</p>
          <code>{item.identifier}</code>
        </div>
      ))}
    </div>
  );
}
