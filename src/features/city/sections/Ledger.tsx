import { useEffect, useRef } from 'react';

import { LEDGER, SECTIONS } from '../data/site.data';
import { ctx2d, mkCanvas, text5, textW5 } from '../engine/pixel';
import { useBoxSize } from '../hooks/useBoxSize';
import { useFrameLoop } from '../hooks/useFrameLoop';
import { useReducedMotion } from '../hooks/useReducedMotion';

/** The board's text as a grid of lit cells, from the 5x7 pixel font. */
function bitmap(textIn: string) {
  const w = textW5(textIn) + 1;
  const cv = mkCanvas(w, 7);
  const c = ctx2d(cv, { willReadFrequently: true });
  text5(c, textIn, 0, 0, '#ffffff');
  const d = c.getImageData(0, 0, w, 7)?.data;
  const on: boolean[][] = Array.from({ length: 7 }, () => Array(w).fill(false));
  if (d)
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < w; x++) on[y][x] = d[(y * w + x) * 4 + 3] > 0;
  return { w, on };
}

const CELL = 7; // CSS px per LED
const LIT = '#FFC53D';
const GLOW = 'rgba(255,197,61,0.35)';
const OFF = '#24180A';

export default function Ledger() {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const size = useBoxSize(box);
  const reduced = useReducedMotion();
  const bits = useRef<ReturnType<typeof bitmap> | null>(null);
  const lastDraw = useRef({ scroll: -1, w: 0, h: 0 });

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    canvas.style.width = `${size.w}px`;
    canvas.style.height = `${size.h}px`;
  }, [size.w, size.h]);

  useFrameLoop(box, (now) => {
    const canvas = cv.current;
    if (!canvas || !size.w || !size.h) return;
    const c = canvas.getContext('2d');
    if (!c) return;
    bits.current ??= bitmap(`${LEDGER.board}   `);
    const { w: bw, on } = bits.current;
    const dpr = window.devicePixelRatio || 1;
    const cell = CELL * dpr;
    const cols = Math.ceil(canvas.width / cell) + 1;
    const rows = Math.floor(canvas.height / cell);
    const top = Math.floor((rows - 7) / 2);
    const scroll = reduced ? 0 : Math.floor(now / 70);
    if (
      lastDraw.current.scroll === scroll &&
      lastDraw.current.w === canvas.width &&
      lastDraw.current.h === canvas.height
    ) {
      return;
    }
    lastDraw.current = { scroll, w: canvas.width, h: canvas.height };
    const r = cell * 0.36;
    const oy = (canvas.height - rows * cell) / 2;
    c.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const gy = y - top;
        const gx = (((x + scroll) % bw) + bw) % bw;
        const lit = gy >= 0 && gy < 7 && on[gy][gx];
        const cx = x * cell + cell / 2;
        const cy = oy + y * cell + cell / 2;
        if (lit) {
          c.fillStyle = GLOW;
          c.beginPath();
          c.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = lit ? LIT : OFF;
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fill();
      }
  });

  return (
    <section className="band deep" id="research">
      <div className="wrap">
        <h2>{SECTIONS.research.title}</h2>
        <p className="sub">{LEDGER.intro}</p>
        <div className="led">
          <div className="ledin" ref={box}>
            <canvas
              ref={cv}
              role="img"
              aria-label={LEDGER.board.replace(/\*/g, '·')}
            />
          </div>
        </div>
        <div className="facts">
          {LEDGER.facts.map(([v, l]) => (
            <div key={l}>
              <b>{v}</b>
              {l}
            </div>
          ))}
        </div>
        <p className="ledger-link">
          <a href={LEDGER.reportUrl}>{LEDGER.reportLabel}</a>
        </p>
      </div>
    </section>
  );
}
