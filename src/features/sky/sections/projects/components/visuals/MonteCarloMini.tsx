/**
 * @file MonteCarloMini.tsx
 * @description trade-simulator card: a small Monte Carlo of equity paths.
 */
import { useMemo, useRef } from 'react';

import { kelly, rng } from '@/features/sky/shared/lib/math';
import { useMotion, useSeenOnce } from '@/features/sky/shared/lib/motion';

// ── Trade simulator: a mini Monte Carlo ────────────────────────────────────

const MC_WIN = 0.55;
const MC_RR = 1.5;

export default function MonteCarloMini() {
  const { animate } = useMotion();
  const ref = useRef<SVGSVGElement>(null);
  const seen = useSeenOnce(ref, 0.3);
  const { paths, medianIndex } = useMemo(() => {
    const r = rng(77);
    const raw: number[][] = [];
    for (let j = 0; j < 26; j++) {
      let e = 1;
      const p = [e];
      for (let i = 0; i < 60; i++) {
        e *= r() < MC_WIN ? 1.015 : 0.99;
        p.push(e);
      }
      raw.push(p);
    }
    const all = raw.flat();
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const toD = (p: number[]) =>
      p
        .map(
          (v, i) =>
            `${i ? 'L' : 'M'}${((i / 60) * 400).toFixed(1)} ${(112 - ((v - lo) / (hi - lo)) * 104).toFixed(1)}`,
        )
        .join(' ');
    const finals = raw.map((p) => p[60]);
    const sorted = [...finals].sort((a, b) => a - b);
    return {
      paths: raw.map(toD),
      medianIndex: finals.indexOf(sorted[13]),
    };
  }, []);
  const draw = animate && seen;
  return (
    <div className="mcw">
      <svg
        ref={ref}
        className="mini"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {paths.map((d, i) =>
          i === medianIndex ? null : (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#8fd0ff"
              strokeOpacity=".55"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray={animate ? 1 : undefined}
              strokeDashoffset={animate ? (draw ? 0 : 1) : undefined}
              style={{ transition: `stroke-dashoffset 1.4s ease ${i * 30}ms` }}
            />
          ),
        )}
        <path
          d={paths[medianIndex]}
          fill="none"
          stroke="#1670c2"
          strokeWidth="2.6"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray={animate ? 1 : undefined}
          strokeDashoffset={animate ? (draw ? 0 : 1) : undefined}
          style={{ transition: 'stroke-dashoffset 1.6s ease .4s' }}
        />
      </svg>
      <div className="mcr">
        <small>KELLY f*</small>
        <b>{Math.round(kelly(MC_WIN, MC_RR) * 100)}%</b>
        <small>
          at {MC_WIN * 100}% wins, {MC_RR}R
        </small>
      </div>
    </div>
  );
}
