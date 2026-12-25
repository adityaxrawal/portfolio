import { useEffect, useRef } from 'react';

import pixelUrl from '../../assets/photo-pixel.png';
import photoUrl from '../../assets/photo.jpg';
import { HERO } from '../../data/site.data';
import {
  drawAssembly,
  drawDissolve,
  makeAssembly,
  makeDissolve,
  type Assembly,
  type Dissolve,
} from '../../engine/pixelAssemble';
import { useFrameLoop } from '../../hooks/useFrameLoop';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { beep } from '../../lib/sound';

/** The canvas is 480 x 600; the 96 x 120 pixel-art portrait is drawn 5x. */
const CW = 480;
const CH = 600;
const SKY = '#eef3fb';
/** How long the dissolve to the photo takes, in ms. */
const TURN = 480;

/** The polaroid: pixel art that assembles itself, and turns into the photo
 * while you point at it. */
export function PixelPhoto() {
  const fig = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const state = useRef({
    art: null as HTMLImageElement | null,
    img: null as HTMLImageElement | null,
    assembly: null as Assembly | null,
    dissolve: null as Dissolve | null,
    start: 0,
    /** 0 is the pixel art, 1 the photo. */
    mix: 0,
    target: 0,
    drawn: -1,
    last: 0,
  });

  useEffect(() => {
    const load = (src: string, key: 'img' | 'art') => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        state.current[key] = img;
        state.current.drawn = -1;
      };
    };
    load(pixelUrl, 'art');
    load(photoUrl, 'img');
  }, []);

  useFrameLoop(fig, (now) => {
    const s = state.current;
    const c = cv.current?.getContext('2d');
    const dt = s.last ? now - s.last : 16;
    s.last = now;
    if (!c || !s.art) return;
    c.imageSmoothingEnabled = false;

    // First sight: the pixels fly together, unless motion is reduced.
    if (!s.assembly && !reduced && s.target === 0) {
      s.assembly = makeAssembly(s.art, CW, CH);
      s.start = now;
    }
    if (s.start && s.assembly) {
      if (s.target === 0 && now - s.start < s.assembly.length) {
        drawAssembly(c, s.assembly, now - s.start, SKY);
        return;
      }
      s.start = 0;
      s.drawn = -1;
    }

    // Pointing at it dissolves the art into the photo, and back.
    if (s.img && !s.dissolve) s.dissolve = makeDissolve(s.art, s.img, CW, CH);
    const step = reduced ? 1 : dt / TURN;
    s.mix =
      s.target > s.mix
        ? Math.min(s.target, s.mix + step)
        : Math.max(s.target, s.mix - step);
    if (s.mix === s.drawn) return;
    s.drawn = s.mix;
    if (s.mix === 0 || !s.dissolve) c.drawImage(s.art, 0, 0, CW, CH);
    else drawDissolve(c, s.dissolve, s.mix);
  });

  const reveal = () => {
    state.current.target = 1;
    beep(880, 0.12, 'triangle', 0.04, 400);
  };
  const hide = () => {
    state.current.target = 0;
  };

  return (
    <figure
      ref={fig}
      className="photo"
      onPointerEnter={reveal}
      onPointerLeave={hide}
    >
      <button
        type="button"
        className="photo-btn"
        aria-label={`${HERO.photoAlt}. Drawn in 8-bit until you point at it or focus it.`}
        onFocus={reveal}
        onBlur={hide}
      >
        <canvas ref={cv} className="pix" width={CW} height={CH} />
      </button>
      <figcaption>
        <span>23</span>
      </figcaption>
    </figure>
  );
}
