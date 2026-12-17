/**
 * @file BeforeAfter.tsx
 * @description Job diagram: a before and after bar for a measured improvement.
 */
import { type CSSProperties } from 'react';

import type { JobVisual as Visual } from '../../work.types';

import Counter from '@/features/sky/shared/components/Counter';

export default function BeforeAfter({
  v,
}: {
  v: Extract<Visual, { kind: 'beforeAfter' }>;
}) {
  return (
    <>
      {v.bars.map((b) => (
        <div className="pbar" key={b.label}>
          <div className="lb">
            <span>{b.label}</span>
            <span>{b.value}</span>
          </div>
          <div className="tr">
            <b
              style={
                {
                  '--w': `${b.width}%`,
                  ...(b.color ? { background: b.color } : {}),
                } as CSSProperties
              }
            />
          </div>
        </div>
      ))}
      <div className="kpis">
        {v.kpis.map((k) => (
          <div key={k.label}>
            <Counter value={k.value} suffix={k.suffix} />
            <span>{k.label}</span>
          </div>
        ))}
      </div>
    </>
  );
}
