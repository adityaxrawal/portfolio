/**
 * @file HeroSky.tsx
 * @description The hero's sky: sun, lens-flare ghosts, three cloud layers,
 * the plane and the cloud bank. Movement is added by the hero hooks.
 */
import type { CSSProperties, Ref } from 'react';

import { CLOUD_LAYERS, FLARE, type CloudSpec } from '../heroScene';

import { Plane } from '@/features/sky/shared/components/SvgDefs';

const cloudStyle = (c: CloudSpec): CSSProperties =>
  ({
    '--y': `${c.y}%`,
    '--w': `${c.w}px`,
    '--d': `${c.d}s`,
    '--p': c.p,
    ...(c.o !== undefined ? { '--o': c.o } : {}),
  }) as CSSProperties;

export default function HeroSky({
  flareRef,
}: {
  flareRef: Ref<HTMLDivElement>;
}) {
  return (
    <>
      <div className="sun" aria-hidden="true">
        <i className="bloom" />
        <i className="rays" />
        <i className="rays r2" />
        <i className="corona" />
        <i className="core" />
      </div>
      <div className="flare" ref={flareRef} aria-hidden="true">
        {FLARE.map(([, r, c, hx], i) => (
          <i
            key={i}
            className={hx ? 'hx' : undefined}
            style={{
              width: r * 2,
              height: r * 2,
              background: `radial-gradient(circle,${c} 0,${c} 55%,rgba(255,255,255,0) 72%)`,
            }}
          />
        ))}
      </div>
      {CLOUD_LAYERS.map((layer) => (
        <div
          key={layer.cls}
          className={`cl-layer ${layer.cls}`}
          aria-hidden="true"
          style={layer.cls === 'l1' ? { zIndex: 3 } : undefined}
        >
          <div className="cl-mouse" data-depth={layer.depth}>
            {layer.clouds.map((c, i) => (
              <div key={i} className="cloud" style={cloudStyle(c)} />
            ))}
          </div>
        </div>
      ))}
      <Plane className="plane" style={{ color: '#fff' }} />
      <div className="bank" aria-hidden="true">
        <span
          className="mv"
          style={{ left: '-4%', width: '42%', height: '70%' }}
        />
        <span style={{ left: '26%', width: '36%', height: '58%' }} />
        <span
          className="mv"
          style={{ left: '52%', width: '44%', height: '76%' }}
        />
        <span style={{ left: '80%', width: '30%', height: '60%' }} />
      </div>
    </>
  );
}
