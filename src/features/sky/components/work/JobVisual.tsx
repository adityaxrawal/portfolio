/**
 * @file JobVisual.tsx
 * @description The small diagram beside each job in the flight log. The kind
 * is picked per job in `data/jobs.ts`; colours come from the job's `color`.
 */
import { useId, type CSSProperties } from 'react';

import type { Job, JobVisual as Visual } from '../../types';
import Counter from '../common/Counter';

/** A DOM-safe prefix for SVG ids, so two diagrams never clash. */
function useSvgId(): (name: string) => string {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (name) => `sky-${base}-${name}`;
}

/** Mixes a hex colour with white; `k` is how much of the colour to keep. */
function tint(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(c * k + 255 * (1 - k)),
  );
  return `rgb(${ch.join(',')})`;
}

function ServiceMap({
  v,
  color,
}: {
  v: Extract<Visual, { kind: 'serviceMap' }>;
  color: string;
}) {
  const id = useSvgId();
  const line = tint(color, 0.55);
  const xs = [80, 200, 320];
  return (
    <svg
      viewBox="0 0 400 300"
      aria-label={`Diagram: ${v.client} to ${v.gateway} to ${v.services.join(', ')} and ${v.store}`}
      role="img"
    >
      <g fontFamily="JetBrains Mono" fontSize="11" textAnchor="middle">
        <path
          id={id('w1')}
          d="M200 52 V110"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          id={id('w2')}
          d="M200 140 C200 170 80 160 80 200"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          id={id('w3')}
          d="M200 140 V200"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          id={id('w4')}
          d="M200 140 C200 170 320 160 320 200"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M80 228 C80 262 200 250 200 268 M320 228 C320 262 200 250 200 268 M200 228 V268"
          stroke={tint(color, 0.32)}
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 4"
        />
        <rect
          x="140"
          y="22"
          width="120"
          height="30"
          rx="10"
          fill="#fff"
          stroke={color}
        />
        <text x="200" y="41" fill="#0b2540">
          {v.client}
        </text>
        <rect x="130" y="110" width="140" height="30" rx="10" fill={color} />
        <text x="200" y="129" fill="#fff">
          {v.gateway}
        </text>
        {v.services.slice(0, 3).map((s, i) => {
          const hot = i === v.highlight;
          return (
            <g key={s}>
              <rect
                x={xs[i] - 50}
                y="200"
                width="100"
                height="28"
                rx="10"
                fill={hot ? '#ffb547' : '#fff'}
                stroke={hot ? undefined : color}
              />
              <text x={xs[i]} y="218" fill="#0b2540">
                {s}
              </text>
            </g>
          );
        })}
        <ellipse cx="200" cy="276" rx="60" ry="14" fill="#0b2540" />
        <text x="200" y="280" fill="#fff">
          {v.store}
        </text>
      </g>
      {(
        [
          ['w1', 5, color, '1.6s', '0s'],
          ['w4', 4, '#ffb547', '2.2s', '.4s'],
          ['w2', 4, color, '2s', '.9s'],
          ['w3', 4, color, '1.4s', '1.2s'],
        ] as const
      ).map(([p, r, c, dur, begin]) => (
        <circle key={p} r={r} fill={c}>
          <animateMotion dur={dur} begin={begin} repeatCount="indefinite">
            <mpath href={`#${id(p)}`} />
          </animateMotion>
        </circle>
      ))}
    </svg>
  );
}

function BeforeAfter({ v }: { v: Extract<Visual, { kind: 'beforeAfter' }> }) {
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

function RequestFlow({
  v,
  color,
}: {
  v: Extract<Visual, { kind: 'requestFlow' }>;
  color: string;
}) {
  const id = useSvgId();
  const line = tint(color, 0.42);
  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label="Diagram: requests flowing through API gateway into Lambda functions"
    >
      <g fontFamily="JetBrains Mono" fontSize="11" textAnchor="middle">
        <path
          id={id('l0')}
          d="M40 150 H150"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          id={id('l1')}
          d="M210 150 C250 150 250 70 300 70"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          id={id('l2')}
          d="M210 150 H300"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <path
          id={id('l3')}
          d="M210 150 C250 150 250 230 300 230"
          stroke={line}
          strokeWidth="2"
          fill="none"
        />
        <text x="40" y="132" fill="#6f8aa5">
          clients
        </text>
        <rect x="150" y="128" width="60" height="44" rx="12" fill={color} />
        <text x="180" y="146" fill="#fff">
          API
        </text>
        <text x="180" y="161" fill="#fff">
          GW
        </text>
        <g fill="#fff" stroke={color}>
          <rect x="300" y="50" width="70" height="40" rx="12" />
          <rect x="300" y="130" width="70" height="40" rx="12" />
          <rect x="300" y="210" width="70" height="40" rx="12" />
        </g>
        <g fill={color} fontSize="18" fontFamily="Instrument Serif">
          <text x="335" y="76">
            λ
          </text>
          <text x="335" y="156">
            λ
          </text>
          <text x="335" y="236">
            λ
          </text>
        </g>
        <text x="200" y="285" fill="#0b2540" fontSize="13" fontWeight="700">
          {v.label}
        </text>
      </g>
      <g fill={color}>
        {(
          [
            ['l0', '1s', '0s'],
            ['l0', '1s', '.33s'],
            ['l0', '1s', '.66s'],
            ['l1', '1.2s', '.2s'],
            ['l2', '1s', '.5s'],
            ['l3', '1.2s', '.8s'],
          ] as const
        ).map(([p, dur, begin], i) => (
          <circle key={i} r="4">
            <animateMotion dur={dur} begin={begin} repeatCount="indefinite">
              <mpath href={`#${id(p)}`} />
            </animateMotion>
          </circle>
        ))}
      </g>
    </svg>
  );
}

const AREA =
  'M0 95 C30 85 50 90 75 70 S125 60 150 55 S200 30 225 38 S270 18 300 12';

function Dashboard({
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

export default function JobVisual({ job }: { job: Job }) {
  const v = job.visual;
  return (
    <div className="vis">
      <div className="cap">{v.caption}</div>
      {v.kind === 'serviceMap' && <ServiceMap v={v} color={job.color} />}
      {v.kind === 'beforeAfter' && <BeforeAfter v={v} />}
      {v.kind === 'requestFlow' && <RequestFlow v={v} color={job.color} />}
      {v.kind === 'dashboard' && <Dashboard v={v} color={job.color} />}
    </div>
  );
}
