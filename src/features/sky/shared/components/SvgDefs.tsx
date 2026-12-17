/**
 * @file SvgDefs.tsx
 * @description Shared SVG filters (cloud edges) and plane symbols. Render once
 * per page; other components reference them with `url(#…)` and `<use>`.
 */
export const PLANE_ID = 'sky-plane';

export default function SvgDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
      focusable="false"
    >
      <filter id="fxCloud" x="-40%" y="-80%" width="180%" height="260%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".011"
          numOctaves={4}
          seed={7}
          result="n"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="n"
          scale={80}
          xChannelSelector="R"
          yChannelSelector="G"
        />
        <feGaussianBlur stdDeviation={5} />
      </filter>
      <filter id="fxCloudSoft" x="-40%" y="-80%" width="180%" height="260%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".02"
          numOctaves={3}
          seed={2}
          result="n"
        />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={50} />
        <feGaussianBlur stdDeviation={9} />
      </filter>
      <symbol id={PLANE_ID} viewBox="0 0 64 64">
        <path fill="currentColor" d="M60 30 6 8l10 22-10 22 54-22Zm-44 0h28" />
        <path d="M16 30h28" stroke="rgba(255,255,255,.6)" strokeWidth="2" />
      </symbol>
    </svg>
  );
}

/** The paper-plane icon, drawn from the shared symbol. */
export function Plane({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={style}
    >
      <use href={`#${PLANE_ID}`} />
    </svg>
  );
}
