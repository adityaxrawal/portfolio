import { THEME as T } from './theme';

export type Ctx = CanvasRenderingContext2D;

/**
 * The last fill colour set on each context, so repeated fills of the same
 * colour skip the (slow) fillStyle parse. Call resetFill after anything
 * that changes fillStyle behind setF's back, like save/restore.
 */
const lastFill = new WeakMap<Ctx, string>();
export const resetFill = (c: Ctx) => {
  lastFill.delete(c);
};

export const ctx2d = (
  cv: HTMLCanvasElement,
  opts?: CanvasRenderingContext2DSettings,
): Ctx => cv.getContext('2d', opts) as Ctx;

export const mkCanvas = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Small seeded random generator, so scenes look the same on every visit. */
export const seed = (n: number) => {
  let s = n >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};

const hex = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const toHex = (c: number[]) =>
  '#' +
  c
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('');

const MIXC = new Map<string, string>();
/** Mix two #rrggbb colours; results are cached because scenes mix a lot. */
export const mix = (a: string, b: string, t: number): string => {
  t = Math.round(t * 200) / 200;
  const key = a + b + t;
  const hit = MIXC.get(key);
  if (hit) return hit;
  const A = hex(a);
  const B = hex(b);
  const v = toHex(A.map((q, i) => lerp(q, B[i], t)));
  if (MIXC.size > 20000) MIXC.clear();
  MIXC.set(key, v);
  return v;
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16,
);
/** 4×4 ordered-dither threshold for a pixel. */
export const dith = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

export const setF = (c: Ctx, col: string) => {
  if (lastFill.get(c) !== col) {
    c.fillStyle = col;
    lastFill.set(c, col);
  }
};
export const R = (
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
) => {
  setF(c, col);
  c.fillRect(x | 0, y | 0, w | 0, h | 0);
};

export const disc = (
  c: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: string,
) => {
  setF(c, col);
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = (y + 0.5 - cy) / ry;
    if (Math.abs(dy) > 1) continue;
    const hw = rx * Math.sqrt(1 - dy * dy);
    const x0 = Math.round(cx - hw);
    const x1 = Math.round(cx + hw);
    if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
  }
};

/** A line of square pixels, `w` wide. */
export const lineP = (
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
  col: string,
) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    R(
      c,
      Math.round(x0 + (x1 - x0) * t - w / 2),
      Math.round(y0 + (y1 - y0) * t - w / 2),
      w,
      w,
      col,
    );
  }
};

/* 5×7 pixel font: one number per row, five bits wide. */
const G5: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 12, 12],
  ',': [0, 0, 0, 0, 12, 4, 8],
  ':': [0, 12, 12, 0, 12, 12, 0],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '+': [0, 4, 4, 31, 4, 4, 0],
  '%': [24, 25, 2, 4, 8, 19, 3],
  '/': [0, 1, 2, 4, 8, 16, 0],
  '=': [0, 0, 31, 0, 31, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '?': [14, 17, 1, 2, 4, 0, 4],
  '^': [4, 14, 21, 4, 4, 4, 0],
  '>': [8, 4, 2, 1, 2, 4, 8],
  '<': [2, 4, 8, 16, 8, 4, 2],
  '*': [0, 0, 0, 12, 12, 0, 0],
  "'": [12, 4, 8, 0, 0, 0, 0],
  '(': [2, 4, 8, 8, 8, 4, 2],
  ')': [8, 4, 2, 2, 2, 4, 8],
};
export const textW5 = (s: string) => s.length * 6 - 1;
export const text5 = (c: Ctx, s: string, x: number, y: number, col: string) => {
  setF(c, col);
  x |= 0;
  y |= 0;
  for (const ch of String(s).toUpperCase()) {
    const g = G5[ch] ?? G5[' '];
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      if (!row) continue;
      for (let b = 0; b < 5; b++)
        if (row & (16 >> b)) c.fillRect(x + b, y + r, 1, 1);
    }
    x += 6;
  }
};

/* ---------- sky by hour of day ---------- */
type Key = [number, string, string];
const SKYK: Key[] = [
  [0, 'N0', 'N1'],
  [4.6, 'N0', 'N1'],
  [5.6, '#2A2350', '#8C4F7E'],
  [6.3, '#5A6BB0', '#F2A27A'],
  [7.3, '#5D9BE0', '#CBE3F2'],
  [12, '#3D86D6', '#B8DDF3'],
  [16.5, '#4F8FD4', '#DCE6E8'],
  [17.6, '#5B5FA6', '#F5A86A'],
  [18.4, '#3A2E6B', '#E0706A'],
  [19.3, 'N0', 'N2'],
  [24, 'N0', 'N1'],
];
/** Top and bottom sky colours for an hour (0–24). */
export const skyAt = (hr: number): [string, string] => {
  const sub = (v: string) =>
    v === 'N0'
      ? T.night
      : v === 'N1'
        ? mix(T.deep, T.night, 0.3)
        : v === 'N2'
          ? mix(T.deep, '#3A1F3A', 0.4)
          : v;
  let i = 0;
  while (i < SKYK.length - 2 && SKYK[i + 1][0] <= hr) i++;
  const a = SKYK[i];
  const b = SKYK[i + 1];
  const t = clamp((hr - a[0]) / (b[0] - a[0]), 0, 1);
  return [mix(sub(a[1]), sub(b[1]), t), mix(sub(a[2]), sub(b[2]), t)];
};
/** 0 for full day, 1 for full night. */
export const darkAt = (hr: number) => {
  if (hr >= 7.2 && hr <= 17.2) return 0;
  if (hr >= 19.4 || hr <= 4.8) return 1;
  if (hr < 7.2) return clamp((7.2 - hr) / 2.4, 0, 1);
  return clamp((hr - 17.2) / 2.2, 0, 1);
};

/** A dithered vertical gradient. */
const skyFill = (
  c: Ctx,
  w: number,
  h: number,
  top: string,
  bot: string,
  steps = 14,
) => {
  const cols: string[] = [];
  for (let i = 0; i <= steps; i++) cols.push(mix(top, bot, i / steps));
  for (let y = 0; y < h; y++) {
    const f = (y / Math.max(1, h - 1)) * steps;
    const base = Math.floor(f);
    const fr = f - base;
    const a = cols[base];
    const b = cols[Math.min(steps, base + 1)];
    if (fr < 0.02 || a === b) {
      R(c, 0, y, w, 1, a);
      continue;
    }
    for (let x = 0; x < w; x++) R(c, x, y, 1, 1, fr > dith(x, y) ? b : a);
  }
};
const SKYCACHE = new Map<string, HTMLCanvasElement>();
/** A cached sky layer, rebuilt only when its size or colours change. */
export const skyLayer = (w: number, h: number, top: string, bot: string) => {
  const key = `${w}x${h}${top}${bot}`;
  let cv = SKYCACHE.get(key);
  if (!cv) {
    if (SKYCACHE.size > 24) SKYCACHE.clear();
    cv = mkCanvas(w, h);
    skyFill(ctx2d(cv), w, h, top, bot);
    SKYCACHE.set(key, cv);
  }
  return cv;
};

/** A soft light cone, drawn as translucent rows or columns. */
export const cone = (
  c: Ctx,
  x: number,
  y: number,
  len: number,
  spread: number,
  col: string,
  a: number,
  dir: 'down' | 'left' | 'right' = 'down',
) => {
  const rgb = hex(col).join(',');
  for (let i = 1; i < len; i++) {
    const hw = i * spread;
    const al = (1 - i / len) * a;
    if (al <= 0.01) continue;
    const rgba = `rgba(${rgb},${al.toFixed(3)})`;
    if (dir === 'down') R(c, x - hw, y + i, hw * 2 + 1, 1, rgba);
    else if (dir === 'right') R(c, x + i, y - hw, 1, hw * 2 + 1, rgba);
    else R(c, x - i, y - hw, 1, hw * 2 + 1, rgba);
  }
};

export const drawSun = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  t: number,
  glow: number,
) => {
  x |= 0;
  y |= 0;
  for (let dy = -r - 6; dy <= r + 6; dy++)
    for (let dx = -r - 6; dx <= r + 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= r || d > r + 6) continue;
      if ((1 - (d - r) / 6) * 0.55 * glow > dith(x + dx, y + dy))
        R(c, x + dx, y + dy, 1, 1, '#FFE7A1');
    }
  for (let k = 0; k < 8; k++) {
    const ang = t / 3000 + (k * Math.PI) / 4;
    const len = 3 + (k % 2) * 2;
    for (let s = 0; s < len; s++) {
      const d = r + 3 + s;
      R(
        c,
        x + Math.cos(ang) * d,
        y + Math.sin(ang) * d,
        1,
        1,
        k % 2 ? '#FFD45A' : '#FFF1B8',
      );
    }
  }
  disc(c, x + 0.5, y + 0.5, r, r, '#FFC63D');
  disc(c, x - 0.5, y - 0.5, r - 1.5, r - 1.5, '#FFDE6E');
  disc(c, x - 1.5, y - 1.5, r * 0.45, r * 0.45, '#FFF6D2');
};

/**
 * A clean pixel crescent: a lit face with a darker rim on the outside, a
 * shaded inner edge, two small craters, and a soft glow that hugs the lit
 * part only, so the crescent stays crisp.
 */
export const drawMoon = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  phase: number,
  glow: number,
) => {
  x |= 0;
  y |= 0;
  const off = r * 1.15 * phase;
  const size = 2 * r + 1;
  const lit = (px: number, py: number, rr: number) =>
    px * px + py * py <= rr * rr &&
    !(phase > 0 && (px - off) ** 2 + (py + 1) ** 2 < r * r * 0.9);
  // Which pixels of the moon's box are lit.
  const mask: boolean[] = [];
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++)
      mask.push(lit(dx + 0.5, dy + 0.5, r + 0.4));
  const at = (dx: number, dy: number) =>
    dx >= -r &&
    dx <= r &&
    dy >= -r &&
    dy <= r &&
    mask[(dy + r) * size + dx + r];
  // Glow: a faint two-step edge around the lit pixels.
  if (glow > 0) {
    c.fillStyle = '#F1E9C8';
    for (let dy = -r - 3; dy <= r + 3; dy++)
      for (let dx = -r - 3; dx <= r + 3; dx++) {
        if (at(dx, dy)) continue;
        let d = 9;
        for (let j = -3; j <= 3; j++)
          for (let i = -3; i <= 3; i++)
            if (at(dx + i, dy + j)) d = Math.min(d, Math.hypot(i, j));
        if (d > 2.3) continue;
        c.globalAlpha = (d <= 1.2 ? 0.11 : 0.05) * glow;
        c.fillRect(x + dx, y + dy, 1, 1);
      }
    c.globalAlpha = 1;
  }
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      if (!at(dx, dy)) continue;
      const px = dx + 0.5;
      const py = dy + 0.5;
      let col = '#F7F1DE';
      if (px * px + py * py > (r - 0.8) ** 2) col = '#DCD2B0';
      else if (!at(dx + 1, dy) || !at(dx + 1, dy - 1)) col = '#E8DFC4';
      else if (
        (px + r * 0.35) ** 2 + (py + r * 0.15) ** 2 < 1.6 ||
        (px + r * 0.15) ** 2 + (py - r * 0.45) ** 2 < 1.1
      )
        col = '#DCD2B0';
      R(c, x + dx, y + dy, 1, 1, col);
    }
};

/* ---------- clouds ---------- */
export type Cloud = { W: number; H: number; px: [number, number, number][] };
/** A cloud mask from overlapping circles, shaded light on top, dark below. */
export const makeCloud = (r: () => number, w: number): Cloud => {
  const blobs: [number, number][] = [];
  const n = 3 + ((r() * 3) | 0);
  let x = 4;
  for (let i = 0; i < n; i++) {
    const rad = i === 0 || i === n - 1 ? 3 + r() * 2 : 4 + r() * (w / 10);
    blobs.push([x + rad, rad]);
    x += rad * 1.25;
  }
  const W = Math.ceil(x + 6);
  const H = Math.ceil(Math.max(...blobs.map((b) => b[1])) + 4);
  const base = H - 2;
  const px: [number, number, number][] = [];
  for (let yy = 0; yy < H; yy++)
    for (let xx = 0; xx < W; xx++) {
      let inside = false;
      let top = 1e9;
      for (const [bx, br] of blobs) {
        const dy = yy - (base - br * 0.7);
        if ((xx - bx) ** 2 + dy * dy <= br * br) {
          inside = true;
          top = Math.min(top, base - br * 0.7 - br);
        }
      }
      if (!inside || yy > base) continue;
      const rel = (yy - top) / Math.max(1, base - top);
      px.push([xx, yy, rel < 0.28 ? 0 : rel < 0.72 ? 1 : 2]);
    }
  return { W, H, px };
};
export const drawCloud = (
  c: Ctx,
  cl: Cloud,
  x: number,
  y: number,
  cols: string[],
) => {
  x |= 0;
  y |= 0;
  for (const [px, py, k] of cl.px) {
    setF(c, cols[k]);
    c.fillRect(x + px, y + py, 1, 1);
  }
};
/** A cloud drifting across the sky. */
export type Drift = { c: Cloud; x: number; y: number; v: number };

/**
 * Move clouds with the wind, wrapping them round a sky `width` wide, and
 * draw them `dy` lower than they were laid out. The header and the footer
 * share it, so their clouds move alike.
 */
export const driftClouds = (
  c: Ctx,
  list: Drift[],
  width: number,
  dy: number,
  step: number,
  wind: number,
  cols: string[],
) => {
  for (const cl of list) {
    cl.x += cl.v * step * (1 + wind * 2);
    if (cl.x > width + 10) cl.x = -cl.c.W;
    if (cl.x < -cl.c.W - 10) cl.x = width;
    drawCloud(c, cl.c, cl.x, cl.y + dy, cols);
  }
};

/** Cloud colours for a darkness level, warm at dusk, theme-tinted at night. */
export const cloudColours = (dark: number) => {
  const dusk = 1 - Math.abs(dark - 0.5) * 2;
  return [
    mix(mix('#FFFFFF', '#FFE0C8', dusk), mix(T.deep, '#9A8FC0', 0.5), dark),
    mix(mix('#EEF2F8', '#F2B2A0', dusk), mix(T.deep, '#6E6496', 0.45), dark),
    mix(mix('#C7D3E3', '#B27C96', dusk), mix(T.deep, T.night, 0.4), dark),
  ];
};

/* ---------- sprites ---------- */
/** Build a sprite canvas from rows of palette letters, with an outline. */
export const mkSprite = (
  rows: string[],
  pal: Record<string, string>,
  outline?: string,
) => {
  const h = rows.length;
  const w = rows[0].length;
  const cv = mkCanvas(w + 2, h + 2);
  const c = ctx2d(cv);
  const at = (x: number, y: number) =>
    y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
  for (let y = -1; y <= h; y++)
    for (let x = -1; x <= w; x++) {
      if (at(x, y)) R(c, x + 1, y + 1, 1, 1, pal[rows[y][x]]);
      else if (
        outline &&
        (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))
      )
        R(c, x + 1, y + 1, 1, 1, outline);
    }
  return cv;
};
export const flipCanvas = (src: HTMLCanvasElement) => {
  const cv = mkCanvas(src.width, src.height);
  const c = ctx2d(cv);
  c.translate(src.width, 0);
  c.scale(-1, 1);
  c.drawImage(src, 0, 0);
  return cv;
};
/** Add a one-pixel outline around everything already drawn on a canvas. */
export const outlinePass = (c: Ctx, w: number, h: number, col: string) => {
  const d = c.getImageData(0, 0, w, h).data;
  const a = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
  const pts: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (
        !a(x, y) &&
        (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))
      )
        pts.push(x, y);
  for (let i = 0; i < pts.length; i += 2) R(c, pts[i], pts[i + 1], 1, 1, col);
};
export const outlineCanvas = (src: HTMLCanvasElement, col: string) => {
  const cv = mkCanvas(src.width, src.height);
  const c = ctx2d(cv, { willReadFrequently: true });
  c.drawImage(src, 0, 0);
  outlinePass(c, cv.width, cv.height, col);
  return cv;
};

/**
 * The sun by day and the moon by night, riding a low arc from `x0` across
 * `span`, highest at `y`. The header and the footer share it, so both show
 * the same sky at the same hour.
 */
export const drawSunMoon = (
  c: Ctx,
  now: number,
  hr: number,
  dark: number,
  x0: number,
  span: number,
  y: number,
  lift = 12,
) => {
  if (hr > 5.6 && hr < 18.9) {
    const t = (hr - 5.6) / 13.3;
    drawSun(
      c,
      x0 + span * t,
      y - Math.sin(Math.PI * t) * lift,
      9,
      now,
      1 - dark * 0.5,
    );
  }
  if (hr > 18.2 || hr < 6.4) {
    const t = ((hr - 18.2 + 24) % 24) / 12.2;
    drawMoon(c, x0 + span * t, y - Math.sin(Math.PI * t) * lift, 8, 0.55, dark);
  }
};

/* ---------- whole-pixel sizing ---------- */
/** A pixel scale near `want` that lands on whole device pixels. */
export const pxScale = (want: number) => {
  const d = window.devicePixelRatio || 1;
  return Math.max(1, Math.round(want * d)) / d;
};
/**
 * Size a pixel-art canvas to fill a box so that every art pixel covers the
 * same whole number of screen pixels. Uneven stretching is what made the
 * pixel lettering hard to read in the first mockup. `detail` gives the
 * canvas that many pixels across each art pixel, for sprites drawn finer
 * than the scene; the scene still works in art pixels.
 */
export const fitPix = (
  cv: HTMLCanvasElement,
  want: number,
  hostW: number,
  hostH: number,
  detail = 1,
): [number, number, number] => {
  const s = pxScale(want);
  const w = Math.max(8, Math.ceil(hostW / s));
  const h = Math.max(8, Math.ceil(hostH / s));
  const d = Math.max(1, Math.round(detail));
  if (cv.width !== w * d || cv.height !== h * d) {
    cv.width = w * d;
    cv.height = h * d;
  }
  cv.style.width = `${w * s}px`;
  cv.style.height = `${h * s}px`;
  return [w, h, s];
};
