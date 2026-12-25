import { useEffect, useRef, useState } from 'react';

import { MH, MW, createBuddy, type BuddyKind } from '../engine/buddy';
import { CITY_SCALE, cityHeight } from '../engine/cityLayout';
import { createFooter } from '../engine/footerScene';
import { ctx2d, mkCanvas } from '../engine/pixel';
import { useLazyRef } from '../hooks/useLazyRef';
import { usePixelCanvas } from '../hooks/usePixelCanvas';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { emit, on, savedBuddy } from '../lib/events';

/** A still, cropped picture of the robot or the squirrel sitting. */
function BuddyIcon({ kind }: { kind: BuddyKind }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const src = mkCanvas(MW, MH);
    const sc = ctx2d(src, { willReadFrequently: true });
    const b = createBuddy();
    b.kind = kind;
    b.st = 'sit';
    b.draw(sc, 1000, 1);
    // crop to the drawn pixels
    const d = sc.getImageData(0, 0, MW, MH)?.data;
    if (!d) return;
    let x0 = MW;
    let y0 = MH;
    let x1 = 0;
    let y1 = 0;
    for (let y = 0; y < MH; y++)
      for (let x = 0; x < MW; x++)
        if (d[(y * MW + x) * 4 + 3]) {
          x0 = Math.min(x0, x);
          y0 = Math.min(y0, y);
          x1 = Math.max(x1, x);
          y1 = Math.max(y1, y);
        }
    if (x1 < x0) return;
    canvas.width = x1 - x0 + 1;
    canvas.height = y1 - y0 + 1;
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
    const c = ctx2d(canvas);
    c.drawImage(
      src,
      x0,
      y0,
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  }, [kind]);
  return <canvas ref={cv} className="pix" aria-hidden="true" />;
}

export default function Footer() {
  const reduced = useReducedMotion();
  const scene = useLazyRef(createFooter);
  // Drawn at the header's pixel size, so both city strips match.
  const { box, canvas, size } = usePixelCanvas({
    scale: CITY_SCALE,
    build: (w, h) => scene.current.build(w, h),
    frame: (c, now) => scene.current.draw(c, now, reduced),
  });
  const [buddy, setBuddy] = useState(savedBuddy);

  const pick = (next: BuddyKind) => {
    if (next === buddy) return;
    setBuddy(next);
    emit({ type: 'buddy', kind: next });
  };

  useEffect(() => {
    const off = on(
      (e) => e.type === 'buddy' && e.kind !== 'next' && setBuddy(e.kind),
    );
    return off;
  }, []);

  return (
    <footer className="foot">
      <div className="footbox" ref={box} style={{ height: cityHeight(size.w) }}>
        <canvas
          ref={canvas}
          className="pix"
          role="img"
          aria-label="The last metro of the night passing the MG Road station sign"
        />
        <div className="buddyctl" role="group" aria-label="Cursor buddy">
          <button
            type="button"
            className="bsw-side"
            aria-label="Use the robot"
            aria-pressed={buddy === 'robot'}
            onClick={() => pick('robot')}
          >
            <BuddyIcon kind="robot" />
          </button>
          <button
            type="button"
            className="bsw"
            data-on={buddy === 'squirrel'}
            aria-label={`Cursor buddy is the ${buddy}. Switch to the ${buddy === 'robot' ? 'squirrel' : 'robot'}`}
            onClick={() => pick(buddy === 'robot' ? 'squirrel' : 'robot')}
          >
            <span className="bsw-knob" />
          </button>
          <button
            type="button"
            className="bsw-side flip"
            aria-label="Use the squirrel"
            aria-pressed={buddy === 'squirrel'}
            onClick={() => pick('squirrel')}
          >
            <BuddyIcon kind="squirrel" />
          </button>
        </div>
      </div>
    </footer>
  );
}
