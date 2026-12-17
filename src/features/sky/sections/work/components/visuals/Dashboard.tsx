/**
 * @file Dashboard.tsx
 * @description Job diagram: a small dashboard with an area chart.
 */
import { type CSSProperties } from 'react';

import type { JobVisual as Visual } from '../../work.types';

import { useSvgId } from './svgHelpers';

const AREA =
  'M0 95 C30 85 50 90 75 70 S125 60 150 55 S200 30 225 38 S270 18 300 12';

export default function Dashboard({
  v,
  color,
}: {
  v: Extract<Visual, { kind: 'dashboard' }>;
  color: string;
}) {
  const id = useSvgId();
  return (
    <div className="dash">
      <div className="tiles">
        {v.tiles.map((t) => (
          <div key={t.title}>
            <b>{t.title}</b>
            {t.note}
          </div>
        ))}
      </div>
      <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={id('ga')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity=".35" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          className="fillA"
          d={`${AREA} V120 H0Z`}
          fill={`url(#${id('ga')})`}
        />
        <path
          className="area"
          d={AREA}
          fill="none"
          stroke={color}
          strokeWidth="3"
        />
      </svg>
      <div className="bars">
        {v.bars.map((h, i) => (
          <i key={i} style={{ '--h': `${h}%` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
