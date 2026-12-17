/**
 * @file RiskLab.tsx
 * @description Monte Carlo of a fixed-fraction strategy with a Kelly readout.
 * Sliders set the edge; "Run again" draws a new set of luck.
 */
import { useEffect, useMemo, useRef, useState } from 'react';

import { QUANT_SECTION, RISK_LAB_DEFAULTS } from '../quant.data';

import { fmt, simulateRiskLab } from '@/features/sky/shared/lib/math';
import { useMotion } from '@/features/sky/shared/lib/motion';

const W = 640;
const H = 220;
const PAD = 12;

export default function RiskLab() {
  const { animate } = useMotion();
  const { risk } = QUANT_SECTION;
  const [win, setWin] = useState(RISK_LAB_DEFAULTS.winRate);
  const [rr, setRr] = useState(RISK_LAB_DEFAULTS.rewardRisk);
  const [f, setF] = useState(RISK_LAB_DEFAULTS.riskPerTrade);
  const [seed, setSeed] = useState(1);
  const medianRef = useRef<SVGPathElement>(null);

  const sim = useMemo(
    () =>
      simulateRiskLab({
        winRate: win / 100,
        rewardRisk: rr,
        riskPerTrade: f / 100,
        seed,
      }),
    [win, rr, f, seed],
  );

  // Log scale so a doubling and a halving look the same size.
  const { lines, startY } = useMemo(() => {
    let lo = 0;
    let hi = 0;
    sim.paths.forEach((p) =>
      p.forEach((v) => {
        const l = Math.log(v);
        if (l < lo) lo = l;
        if (l > hi) hi = l;
      }),
    );
    const span = hi - lo || 1;
    const y = (v: number) =>
      PAD + (1 - (Math.log(v) - lo) / span) * (H - PAD * 2);
    const n = sim.paths[0].length - 1;
    const toD = (p: number[]) =>
      p
        .map(
          (v, i) =>
            `${i ? 'L' : 'M'}${((i / n) * W).toFixed(1)} ${y(v).toFixed(1)}`,
        )
        .join(' ');
    return {
      lines: sim.paths.map((p) => ({ d: toD(p), up: p[p.length - 1] >= 1 })),
      startY: y(1),
    };
  }, [sim]);

  // Draw the median path in.
  useEffect(() => {
    const el = medianRef.current;
    if (!el || !animate) return;
    const len = el.getTotalLength();
    el.style.transition = 'none';
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = `${len}`;
    void el.getBoundingClientRect();
    el.style.transition = 'stroke-dashoffset 1.1s ease';
    el.style.strokeDashoffset = '0';
  }, [lines, animate]);

  const e = sim.expectancy;
  const medianPct = (sim.median - 1) * 100;
  const median = lines[sim.medianIndex];
  return (
    <article className="qc w8 risk" data-r>
      <span className="lab">{risk.label}</span>
      <h3>{risk.title}</h3>
      <p className="sub">{risk.sub}</p>
      <div className="rk">
        <div className="rkin">
          <label>
            Win rate
            <input
              type="range"
              min={30}
              max={70}
              step={1}
              value={win}
              onChange={(ev) => setWin(Number(ev.target.value))}
            />
            <output>{win}%</output>
          </label>
          <label>
            Reward : risk
            <input
              type="range"
              min={0.5}
              max={4}
              step={0.1}
              value={rr}
              onChange={(ev) => setRr(Number(ev.target.value))}
            />
            <output>{rr.toFixed(1)}R</output>
          </label>
          <label>
            Risk / trade
            <input
              type="range"
              min={0.25}
              max={6}
              step={0.25}
              value={f}
              onChange={(ev) => setF(Number(ev.target.value))}
            />
            <output>{f}%</output>
          </label>
          <button
            className="rerun"
            type="button"
            onClick={() => setSeed((s) => s + 1)}
          >
            Run again
          </button>
        </div>
        {/* The chart stretches to its box, so its labels are HTML and keep
            their shape at every width. */}
        <div className="rkc">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`Monte Carlo equity paths. Median result ${fmt(medianPct)}%.`}
          >
            <line
              x1="0"
              x2={W}
              y1={startY}
              y2={startY}
              stroke="rgba(255,255,255,.25)"
              strokeDasharray="4 6"
              vectorEffect="non-scaling-stroke"
            />
            {lines.map((l, i) =>
              i === sim.medianIndex ? null : (
                <path
                  key={i}
                  d={l.d}
                  fill="none"
                  stroke={l.up ? '#6ef0be' : '#ff9e9e'}
                  strokeOpacity=".28"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
              ),
            )}
            <path
              ref={medianRef}
              d={median.d}
              fill="none"
              stroke="#fff"
              strokeWidth="2.6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            className="rkl"
            style={{ top: `${((startY - 6) / H) * 100}%` }}
            aria-hidden="true"
          >
            start
          </span>
          <span className="rkl med" aria-hidden="true">
            median
          </span>
        </div>
      </div>
      <div className="pstats k4">
        <div>
          EXPECTANCY
          <b style={{ color: e > 0 ? '#6ef0be' : '#ff9e9e' }}>
            {e >= 0 ? '+' : ''}
            {e.toFixed(2)}R
          </b>
        </div>
        <div>
          KELLY f*
          <b>
            {sim.kelly > 0 ? `${(sim.kelly * 100).toFixed(1)}%` : 'no edge'}
          </b>
        </div>
        <div>
          MEDIAN RESULT
          <b
            title={`5th to 95th percentile: ${fmt((sim.p5 - 1) * 100)}% to ${fmt((sim.p95 - 1) * 100)}%`}
          >
            {medianPct >= 0 ? '+' : ''}
            {fmt(medianPct)}%
          </b>
        </div>
        <div>
          RUNS WITH 20% DRAWDOWN
          <b>{Math.round(sim.drawdown20Share * 100)}%</b>
        </div>
      </div>
    </article>
  );
}
