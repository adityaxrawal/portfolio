/**
 * @file CostChart.tsx
 * @description Signal strength against the result after costs, drawn from
 * `LEDGER_SIGNALS`. Bars grow in when the dialog opens.
 */
import { useEffect, useState } from 'react';

import { LEDGER_SIGNALS } from '@/features/sky/sections/quant/quant.data';
import { useMotion } from '@/features/sky/shared/lib/motion';

const W = 560;
const H = 220;
const BASE = 176;
const BW = 70;
const MAX = Math.max(...LEDGER_SIGNALS.map((s) => s.tStat)) * 1.15;

export default function CostChart({ caption }: { caption: string }) {
  const { animate } = useMotion();
  const [grown, setGrown] = useState(!animate);
  useEffect(() => {
    if (!animate) return;
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, [animate]);

  const summary = LEDGER_SIGNALS.map(
    (s) => `${s.name}: t-stat ${s.tStat}, ${s.afterCosts} after costs`,
  ).join('. ');

  return (
    <figure className="ich">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary}>
        <line x1="10" x2={W - 10} y1={BASE} y2={BASE} stroke="#d5e6f5" />
        <g fontFamily="JetBrains Mono" fontSize="11" textAnchor="middle">
          {LEDGER_SIGNALS.map((s, i) => {
            const x = 20 + i * 108;
            const h = grown ? (s.tStat / MAX) * (BASE - 24) : 0;
            const color = s.survivedCosts ? '#12b981' : '#ef5b5b';
            return (
              <g key={s.name}>
                <rect
                  x={x}
                  y={BASE - h}
                  width={BW}
                  height={h}
                  rx="6"
                  fill={color}
                  style={{ transition: 'y .9s ease, height .9s ease' }}
                />
                <text
                  x={x + BW / 2}
                  y={BASE - h - 6}
                  fill="#0b2540"
                  fontWeight="700"
                >
                  t {s.tStat}
                </text>
                <text x={x + BW / 2} y={BASE + 16} fill="#3d5a78">
                  {s.name}
                </text>
                <text
                  x={x + BW / 2}
                  y={BASE + 32}
                  fill={s.survivedCosts ? '#0e9468' : '#d63d3d'}
                >
                  {s.afterCosts}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
