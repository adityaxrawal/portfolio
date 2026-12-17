/**
 * @file ProjectVisuals.tsx
 * @description The small moving illustrations inside project cards. They
 * are illustrations, not live data; the ones drawn from made-up numbers say
 * so under the picture (`sampleNote` in `data/projects.ts`).
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import { FORMULAS, SAMPLE_EVENTS, SAMPLE_MONTHS } from '../../data/projects';
import { LEDGER_SIGNALS } from '../../data/quant';
import { kelly, rng } from '../../lib/math';
import {
  useInView,
  useInterval,
  useMotion,
  useSeenOnce,
} from '../../lib/motion';

/** Runs a timer only while the element is on screen and motion is on. */
function useLiveTick<T extends Element>(ms: number, tick: () => void) {
  const { animate } = useMotion();
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useInView(ref, setVisible, { threshold: 0.2 });
  useInterval(tick, ms, animate && visible);
  return ref;
}

// ── VANTA: backtest → paper → live, plus the ledger chart ─────────────────

const STAGES = ['Backtest', 'Paper', 'Live'];

export function Stages() {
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

export function LedgerChart() {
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

// ── Trade simulator: a mini Monte Carlo ────────────────────────────────────

const MC_WIN = 0.55;
const MC_RR = 1.5;

export function MonteCarloMini() {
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

// ── Realtime market events: a sample feed ──────────────────────────────────

export function EventFeed({
  flow,
  sampleNote,
}: {
  flow?: string[];
  sampleNote?: string;
}) {
  const [start, setStart] = useState(0);
  const [n, setN] = useState(0);
  const ref = useLiveTick<HTMLUListElement>(1800, () => {
    setStart((s) => (s + 1) % SAMPLE_EVENTS.length);
    setN((v) => v + 1);
  });
  const shown = Array.from({ length: 4 }, (_, i) => {
    const idx = (start + 3 - i) % SAMPLE_EVENTS.length;
    return { ...SAMPLE_EVENTS[idx], key: n - i };
  });
  return (
    <>
      {flow && (
        <div className="flow" aria-label={`Pipeline: ${flow.join(', ')}`}>
          {flow.map((f, i) => (
            <span key={f} style={{ display: 'contents' }}>
              {i > 0 && <i />}
              <span>{f}</span>
            </span>
          ))}
        </div>
      )}
      <ul className="feed" ref={ref} aria-label="Simulated event feed">
        {shown.map((e) => (
          <li key={e.key}>
            <b style={{ background: e.color }}>{e.tag}</b>
            {e.text}
          </li>
        ))}
      </ul>
      {sampleNote && <small className="smp">{sampleNote}</small>}
    </>
  );
}

// ── Delta Exchange journal: sample monthly bars ────────────────────────────

export function MonthlyBars({ sampleNote }: { sampleNote?: string }) {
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

// ── Dinero: alerts matched to statement lines ──────────────────────────────

const RECON_W = [72, 48, 60, 60, 72, 48];

export function Reconcile() {
  const { animate } = useMotion();
  const [on, setOn] = useState(false);
  const ref = useLiveTick<HTMLDivElement>(4200, () => setOn((v) => !v));
  const seen = useSeenOnce(ref, 0.3);
  useEffect(() => {
    if (seen) setOn(true);
  }, [seen]);
  return (
    <div
      ref={ref}
      className={on || !animate ? 'recon on' : 'recon'}
      aria-label="Email alerts matched to statement lines"
    >
      <div className="col">
        <small>ALERTS</small>
        {RECON_W.slice(0, 3).map((w, i) => (
          <span key={i} style={{ '--w': `${w}%` } as CSSProperties} />
        ))}
      </div>
      <svg viewBox="0 0 60 90" aria-hidden="true">
        <path d="M2 22 C30 22 30 22 58 22" />
        <path d="M2 46 C30 46 30 70 58 70" />
        <path d="M2 70 C30 70 30 46 58 46" />
      </svg>
      <div className="col">
        <small>STATEMENT</small>
        {RECON_W.slice(3).map((w, i) => (
          <span key={i} style={{ '--w': `${w}%` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

// ── 1lasthour: rotating formulas ───────────────────────────────────────────

export function Formulas() {
  const { animate } = useMotion();
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const ref = useLiveTick<HTMLDivElement>(3200, () => {
    setOut(true);
    window.setTimeout(() => {
      setI((v) => (v + 1) % FORMULAS.length);
      setOut(false);
    }, 350);
  });
  const f = FORMULAS[i];
  return (
    <div className="fx" ref={ref} aria-live="off">
      <small>{f.name}</small>
      <div className={out && animate ? 'fxe out' : 'fxe'}>
        {f.parts.map((p, j) =>
          typeof p === 'string' ? (
            <span key={j}>{p}</span>
          ) : (
            <span key={j} className="fr">
              <span>{p.num}</span>
              <span>{p.den}</span>
            </span>
          ),
        )}
      </div>
    </div>
  );
}
