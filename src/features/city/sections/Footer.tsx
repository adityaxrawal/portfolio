import { useEffect, useRef, useState } from 'react';

import { FOOTER, OWNER, STATIONS } from '../data/site.data';
import { MH, MW, createBuddy, type BuddyKind } from '../engine/buddy';
import { FINE } from '../engine/character';
import { CITY_SCALE } from '../engine/cityLayout';
import { createFooter } from '../engine/footerScene';
import { ctx2d, mkCanvas, pxScale } from '../engine/pixel';
import { useLazyRef } from '../hooks/useLazyRef';
import { usePixelCanvas } from '../hooks/usePixelCanvas';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { cityClock } from '../lib/cityClock';
import { emit, on, savedBuddy } from '../lib/events';

import { isPlainLeftClick, navigate } from '@/app/router';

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

/** Below this width the footer stacks its text and the room gets a narrower layout. */
const PHONE_W = 560;
/** Height of the living apartment room under the footer's text, in CSS px. */
const sceneHeight = (width: number) => (width && width < PHONE_W ? 320 : 440);

function BuddySwitch() {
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
  );
}

const ELSEWHERE = [
  ['GitHub', OWNER.github],
  ['LinkedIn', OWNER.linkedIn],
  ['X', OWNER.twitter],
  ['Résumé', OWNER.resume],
].filter(([, href]) => href);

export default function Footer() {
  const reduced = useReducedMotion();
  const scene = useLazyRef(createFooter);
  const [note, setNote] = useState<string | null>(null);
  const noteTimer = useRef<number | null>(null);

  // The scene fills the whole footer behind the text, at the header's pixel
  // size and hour, so the page ends inside Aditya's room overlooking the city.
  const { box, canvas, size, pointer } = usePixelCanvas<HTMLElement>({
    scale: CITY_SCALE,
    detail: FINE,
    build: (w, h) => {
      const px = pxScale(CITY_SCALE);
      const css = w * px;
      scene.current.build(
        w,
        h,
        Math.round(sceneHeight(css) / px),
        css < PHONE_W,
      );
    },
    frame: (c, now) =>
      scene.current.draw(c, now, cityClock.at(now) / 60, reduced),
  });

  // Wire playful click/hover easter eggs directly on the room canvas
  // (football kick, desk lamp, floor lamp, fairy lights, vinyl turntable).
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;

    const onMove = (e: PointerEvent) => {
      const pt = pointer({
        clientX: e.clientX,
        clientY: e.clientY,
        currentTarget: cv,
      });
      const hit = scene.current.hitTest(pt.x, pt.y);
      cv.style.cursor = hit ? 'pointer' : 'default';
    };

    const onLeave = () => {
      cv.style.cursor = 'default';
    };

    const onClick = (e: MouseEvent) => {
      const pt = pointer({
        clientX: e.clientX,
        clientY: e.clientY,
        currentTarget: cv,
      });
      const msg = scene.current.interact(pt.x, pt.y);
      if (!msg) return;
      setNote(msg);
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
      noteTimer.current = window.setTimeout(() => setNote(null), 2200);
    };

    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('click', onClick);
    return () => {
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
      cv.removeEventListener('click', onClick);
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
    };
  }, [canvas, pointer, scene]);

  return (
    <footer className="foot" ref={box}>
      <canvas
        ref={canvas}
        className="pix foot-scene"
        role="img"
        aria-label={FOOTER.scene}
      />
      <div
        className="wrap foot-in"
        style={{ paddingBottom: sceneHeight(size.w) }}
      >
        <div className="foot-top">
          <div className="foot-brand">
            <p className="foot-name">{OWNER.name}</p>
            <p className="foot-line">{FOOTER.line}</p>
          </div>
          <nav className="foot-cols" aria-label="Footer">
            <div>
              <p className="foot-head">{FOOTER.heads.sections}</p>
              <ul>
                {STATIONS.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
                <li>
                  <a
                    href="/notes"
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        navigate('/notes');
                      }
                    }}
                  >
                    Notes
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="foot-head">{FOOTER.heads.elsewhere}</p>
              <ul>
                {ELSEWHERE.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="foot-head">{FOOTER.heads.hi}</p>
              <ul>
                <li>
                  <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>
                </li>
                <li>
                  <a href="#top">
                    {FOOTER.top} <span aria-hidden="true">↑</span>
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="foot-bottom">
          <p>
            © {new Date().getFullYear()} {OWNER.name}
          </p>
          <p
            className={`foot-hint${note ? ' is-live' : ''}`}
            aria-live="polite"
          >
            {note ?? FOOTER.hint}
          </p>
          <BuddySwitch />
        </div>
      </div>
    </footer>
  );
}
