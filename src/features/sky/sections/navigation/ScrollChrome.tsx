/**
 * @file ScrollChrome.tsx
 * @description Fixed decorations driven by scroll: the progress line at the
 * top, the altimeter on the right and the time-of-day tint over the page.
 */
import { useRef } from 'react';

import { fmt } from '@/features/sky/shared/lib/math';
import { useScrollProgress } from '@/features/sky/shared/lib/motion';

type Rgb = [number, number, number];
const mix = (a: Rgb, b: Rgb, t: number): Rgb =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t)) as Rgb;

/** Morning glow at the top, clear midday, dusk, then night at the end. */
function tint(p: number): { color: Rgb; opacity: number } {
  if (p < 0.12)
    return { color: [255, 210, 140], opacity: ((0.12 - p) / 0.12) * 0.5 };
  if (p < 0.62) return { color: [255, 255, 255], opacity: 0 };
  if (p < 0.92) {
    const t = (p - 0.62) / 0.3;
    return {
      color: mix([255, 170, 110], [255, 120, 110], t),
      opacity: Math.sin((t * Math.PI) / 2) * 0.55,
    };
  }
  const t = (p - 0.92) / 0.08;
  return {
    color: mix([255, 120, 110], [20, 40, 90], t),
    opacity: 0.55 + t * 0.2,
  };
}

export default function ScrollChrome() {
  const progRef = useRef<HTMLDivElement>(null);
  const altBarRef = useRef<HTMLElement>(null);
  const altTextRef = useRef<HTMLDivElement>(null);
  const tintRef = useRef<HTMLDivElement>(null);

  useScrollProgress((p) => {
    if (progRef.current) progRef.current.style.transform = `scaleX(${p})`;
    if (altBarRef.current)
      altBarRef.current.style.setProperty('--a', `${p * 100}%`);
    if (altTextRef.current) {
      altTextRef.current.textContent = `ALT ${fmt(Math.round((p * 41000) / 100) * 100)} FT`;
    }
    const el = tintRef.current;
    if (el) {
      const { color, opacity } = tint(p);
      el.style.background = `linear-gradient(180deg,rgba(${color},0) 0%,rgba(${color},${opacity > 0 ? 1 : 0}) 100%)`;
      el.style.opacity = opacity.toFixed(3);
    }
  });

  return (
    <>
      <div className="prog" ref={progRef} aria-hidden="true" />
      <div className="todlay" ref={tintRef} aria-hidden="true" />
      <div className="altm" aria-hidden="true">
        <div className="rail">
          <b ref={altBarRef} />
        </div>
        <div className="rd mono" ref={altTextRef}>
          ALT 0 FT
        </div>
      </div>
    </>
  );
}
