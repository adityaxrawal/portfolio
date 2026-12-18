/**
 * @file Stages.tsx
 * @description algos-dashboard card: a strategy moving from backtest to paper to live.
 */
import { useState, type CSSProperties } from 'react';

import { useLiveTick } from './useLiveTick';

// ── VANTA: backtest → paper → live, plus the ledger chart ─────────────────

const STAGES = ['Backtest', 'Paper', 'Live'];

export default function Stages() {
  const [k, setK] = useState(0);
  const ref = useLiveTick<HTMLDivElement>(1600, () =>
    setK((v) => (v + 1) % STAGES.length),
  );
  return (
    <div
      className="stages"
      ref={ref}
      aria-label="Backtest, paper, live pipeline"
    >
      {STAGES.map((s, i) => (
        <span key={s} style={{ display: 'contents' }}>
          {i > 0 && (
            <i style={{ '--f': i <= k ? '100%' : '0%' } as CSSProperties} />
          )}
          <span className={i <= k ? 'on' : undefined}>{s}</span>
        </span>
      ))}
    </div>
  );
}
