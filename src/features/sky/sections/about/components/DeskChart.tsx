/**
 * @file DeskChart.tsx
 * @description A random-walk price line on the trading desk. It ticks while
 * on screen and stays still when motion is off.
 */
import { useMemo, useRef, useState } from 'react';

import { rng } from '@/features/sky/shared/lib/math';
import {
  useInView,
  useInterval,
  useMotion,
} from '@/features/sky/shared/lib/motion';

const N = 60;
const W = 400;
const H = 110;

function seedWalk(): number[] {
  const r = rng(21);
  const pts = [50];
  for (let i = 1; i < N; i++) pts.push(pts[i - 1] + (r() - 0.48) * 8);
  return pts;
}

export default function DeskChart() {
  const { animate } = useMotion();
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(false);
  const [pts, setPts] = useState(seedWalk);
  useInView(ref, setVisible, { threshold: 0.1 });

  useInterval(
    () =>
      setPts((p) => [
        ...p.slice(1),
        p[p.length - 1] + (Math.random() - 0.48) * 8,
      ]),
    700,
    animate && visible,
  );

  const { line, area, up } = useMemo(() => {
    const lo = Math.min(...pts);
    const hi = Math.max(...pts);
    const span = hi - lo || 1;
    const xy = pts.map(
      (v, i) =>
        [(i / (N - 1)) * W, H - 10 - ((v - lo) / span) * (H - 20)] as const,
    );
    const d = xy
      .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(' ');
    return {
      line: d,
      area: `${d} L${W} ${H} L0 ${H} Z`,
      up: pts[pts.length - 1] >= pts[0],
    };
  }, [pts]);

  const c = up ? '#6ef0be' : '#ff9e9e';
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky-desk-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity=".35" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#sky-desk-g)" />
      <path
        d={line}
        fill="none"
        stroke={c}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
