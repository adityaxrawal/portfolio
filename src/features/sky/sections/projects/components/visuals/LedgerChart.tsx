/**
 * @file LedgerChart.tsx
 * @description algos-dashboard card: the research ledger's signals drawn as a chart.
 */
import { useRef } from 'react';

import { LEDGER_SIGNALS } from '@/features/sky/sections/quant/quant.data';
import { useSeenOnce } from '@/features/sky/shared/lib/motion';

export default function LedgerChart() {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useSeenOnce(ref, 0.3);
  const B = 98;
  const MX = 7;
  const y = (t: number) => B - (t / MX) * (B - 16);
  const label =
    'Research ledger: t-statistics of five signals. ' +
    LEDGER_SIGNALS.map(
      (s) =>
        `${s.name} ${s.tStat} ${s.survivedCosts ? 'survived costs' : 'failed after costs'}`,
    ).join(', ') +
    '.';
  return (
    <svg
      ref={ref}
      className={seen ? 'mini eq ledg on' : 'mini eq ledg'}
      viewBox="0 0 400 120"
      role="img"
      aria-label={label}
    >
      <line
        x1="0"
        x2="400"
        y1={y(2)}
        y2={y(2)}
        stroke="#9fc9ee"
        strokeDasharray="4 5"
      />
      <text
        x="398"
        y={y(2) - 4}
        textAnchor="end"
        fontSize="9"
        fontFamily="JetBrains Mono"
        fill="#6f8aa5"
      >
        t = 2
      </text>
      <line x1="0" x2="400" y1={B} y2={B} stroke="#d7e8f8" />
      <g fontFamily="JetBrains Mono" textAnchor="middle">
        {LEDGER_SIGNALS.map((s, i) => {
          const x = 14 + i * 78;
          const top = y(s.tStat);
          return (
            <g key={s.name}>
              <rect
                className="lb"
                x={x}
                y={top}
                width="46"
                height={B - top}
                rx="5"
                fill={s.survivedCosts ? '#12b981' : '#ef5b5b'}
                style={{ transitionDelay: `${i * 90}ms` }}
              />
              <text
                x={x + 23}
                y={top - 4}
                fontSize="10"
                fontWeight="700"
                fill="#0b2540"
              >
                {s.tStat.toFixed(2)}
              </text>
              <text x={x + 23} y={B + 14} fontSize="9" fill="#3d5a78">
                {s.name}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
