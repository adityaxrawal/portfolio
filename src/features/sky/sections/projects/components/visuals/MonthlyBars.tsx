/**
 * @file MonthlyBars.tsx
 * @description delta-exchange-dashboard card: sample monthly P&L bars (sample data, labelled).
 */
import { useRef } from 'react';

import { SAMPLE_MONTHS } from '../../projects.data';

import { useSeenOnce } from '@/features/sky/shared/lib/motion';

// ── Delta Exchange journal: sample monthly bars ────────────────────────────

export default function MonthlyBars({ sampleNote }: { sampleNote?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useSeenOnce(ref, 0.3);
  const MID = 50;
  const SC = 1.25;
  return (
    <>
      <svg
        ref={ref}
        className={seen ? 'mini mbars on' : 'mini mbars'}
        viewBox="0 0 200 90"
        role="img"
        aria-label="Sample monthly P&L bars"
      >
        <line x1="0" x2="200" y1={MID} y2={MID} stroke="#d7e8f8" />
        {SAMPLE_MONTHS.map((m, i) => {
          const x = 6 + i * 24;
          const h = Math.abs(m.pnl) * SC;
          const up = m.pnl >= 0;
          return (
            <g key={i}>
              <rect
                className="mb"
                x={x}
                y={up ? MID - h : MID}
                width="18"
                height={h}
                rx="3"
                fill={up ? '#12b981' : '#ef5b5b'}
                style={{
                  transformOrigin: up ? 'bottom' : 'top',
                  transitionDelay: `${i * 60}ms`,
                }}
              />
              <text
                x={x + 9}
                y="88"
                textAnchor="middle"
                fontSize="7"
                fontFamily="JetBrains Mono"
                fill="#6f8aa5"
              >
                {m.trades}
              </text>
            </g>
          );
        })}
      </svg>
      {sampleNote && <small className="smp">{sampleNote}</small>}
    </>
  );
}
