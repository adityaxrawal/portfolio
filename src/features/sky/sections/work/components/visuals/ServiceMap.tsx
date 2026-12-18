/**
 * @file ServiceMap.tsx
 * @description Job diagram: services connected around a hub.
 */
import type { JobVisual as Visual } from '../../work.types';

import { tint, useSvgId } from './svgHelpers';

export default function ServiceMap({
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
