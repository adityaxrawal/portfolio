import { R, disc, mix, type Ctx } from './pixel';
import { THEME as T } from './theme';

const shade = (col: string, k: number) => mix(col, '#000000', k);

export const drawVS = (
  c: Ctx,
  b: { x: number; w: number; h: number },
  base: number,
  dark: number,
) => {
  const stone = mix('#EADFC8', '#B89A62', dark * 0.7);
  const sh = shade(stone, 0.15);
  const lit = dark > 0.5;
  const y = base - b.h;
  const cxm = (b.x + b.w / 2) | 0;
  R(c, b.x, y, b.w, b.h, stone);
  R(c, b.x, y, b.w, 2, mix(stone, '#FFFFFF', 0.3));
  for (let px = b.x + 3; px < b.x + b.w - 3; px += 4)
    R(c, px, y + 6, 1, b.h - 10, sh);
  for (let wy = y + 8; wy < base - 6; wy += 7)
    for (let wx = b.x + 5; wx < b.x + b.w - 5; wx += 4)
      R(c, wx, wy, 2, 3, lit ? '#FFDC8C' : '#8C7A62');
  R(c, b.x - 2, base - 3, b.w + 4, 3, sh);
  R(c, cxm - 13, y - 12, 26, 12, stone);
  for (let px = cxm - 11; px < cxm + 12; px += 3) R(c, px, y - 9, 1, 9, sh);
  for (let i = 0; i < 6; i++)
    R(c, cxm - 13 + i * 2, y - 13 - i, 26 - i * 4, 1, stone);
  R(c, cxm - 6, y - 24, 12, 6, stone);
  R(c, cxm - 6, y - 24, 12, 1, sh);
  disc(c, cxm, y - 25, 7, 7, stone);
  R(c, cxm - 8, y - 24, 16, 8, stone);
  disc(c, cxm - 2, y - 28, 2, 2, mix(stone, '#FFFFFF', 0.35));
  R(c, cxm, y - 38, 1, 7, '#6E6458');
  R(c, cxm + 1, y - 38, 4, 1, '#FF9933');
  R(c, cxm + 1, y - 37, 4, 1, '#FFFFFF');
  R(c, cxm + 1, y - 36, 4, 1, '#138808');
  for (const sx of [b.x + 6, b.x + b.w - 7]) {
    R(c, sx - 3, y - 6, 7, 6, stone);
    disc(c, sx + 0.5, y - 6, 3.5, 3.5, stone);
  }
  if (lit)
    for (let px = b.x; px < b.x + b.w; px += 2)
      R(c, px, y - 1, 1, 1, '#FFE7A8');
};

/** A distant building in the skyline, shared by every scene. */
export type Far = {
  x: number;
  w: number;
  h: number;
  top: 'spire' | 'step' | 'flat' | 'crown';
  lights: number[];
};

/** A row of distant buildings across `width`, no taller than `maxH`. */
export const makeFar = (
  r: () => number,
  width: number,
  maxH: number,
): Far[] => {
  const far: Far[] = [];
  let x = -8;
  while (x < width + 10) {
    const bw = 12 + ((r() * 22) | 0);
    const bh = Math.min(24 + ((r() * 36) | 0), maxH);
    far.push({
      x,
      w: bw,
      h: bh,
      top: r() < 0.25 ? 'spire' : r() < 0.5 ? 'step' : 'flat',
      lights: Array.from({ length: 40 }, () => r()),
    });
    x += bw + ((r() * 4) | 0);
  }
  return far;
};

/** Draws a skyline row standing on `base`, shifted left by `dx` (for parallax). */
/** Rooftop shapes on the distant skyline. */
const TOPS: Partial<
  Record<
    Far['top'],
    (
      c: Ctx,
      bx: number,
      y: number,
      f: Far,
      col: string,
      now: number,
      dark: number,
    ) => void
  >
> = {
  spire: (c, bx, y, f, col) => R(c, (bx + f.w / 2) | 0, y - 6, 1, 6, col),
  step: (c, bx, y, f, col) => R(c, bx + 3, y - 4, f.w - 6, 4, col),
  // UB City's crown, with a blinking aircraft light after dusk.
  crown: (c, bx, y, f, col, now, dark) => {
    R(c, bx + 2, y - 5, f.w - 4, 5, col);
    R(c, bx + 5, y - 10, f.w - 10, 5, col);
    R(c, (bx + f.w / 2) | 0, y - 18, 1, 8, col);
    if (dark > 0.4 && ((now / 600) | 0) % 2)
      R(c, (bx + f.w / 2) | 0, y - 19, 1, 1, '#FF4A4A');
  },
};

/** Lit windows on a distant building after dusk. */
const farWindows = (
  c: Ctx,
  f: Far,
  bx: number,
  y: number,
  base: number,
  dark: number,
  lit: number,
  wh: number,
) => {
  let k = 0;
  for (let wy = y + 4; wy < base - 4; wy += 5)
    for (let wx = bx + 2; wx < bx + f.w - 2; wx += 4)
      if (f.lights[k++ % 40] < dark * lit)
        R(c, wx, wy, 1, wh, f.lights[k % 40] < 0.5 ? '#FFD978' : '#E8C27A');
};

export const drawFar = (
  c: Ctx,
  far: Far[],
  base: number,
  now: number,
  dark: number,
  skyB: string,
  width = Infinity,
  dx = 0,
  /** Share of windows lit at full dark, and how many rows each window is. */
  win: { lit?: number; h?: number } = {},
) => {
  const lit = win.lit ?? 0.22;
  const wh = win.h ?? 1;
  const col = mix(mix(skyB, '#4A4466', 0.45), mix(T.deep, T.night, 0.35), dark);
  for (const f of far) {
    const bx = f.x - dx;
    if (bx > width || bx + f.w < 0) continue;
    const y = base - f.h;
    R(c, bx, y, f.w, f.h, col);
    TOPS[f.top]?.(c, bx, y, f, col, now, dark);
    if (dark > 0.3) farWindows(c, f, bx, y, base, dark, lit, wh);
  }
};
