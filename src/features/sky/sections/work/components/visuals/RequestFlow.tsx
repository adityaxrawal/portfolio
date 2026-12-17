/**
 * @file RequestFlow.tsx
 * @description Job diagram: requests flowing through a pipeline.
 */
import type { JobVisual as Visual } from '../../work.types';

import { tint, useSvgId } from './svgHelpers';

export default function RequestFlow({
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
