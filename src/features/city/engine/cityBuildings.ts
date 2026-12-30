import { drawVS } from './cityLandmarks';
import { R, mix, type Ctx } from './pixel';
import { THEME as T } from './theme';

/** A building in the near row of the header city. */
export type Near = {
  type: 'apt' | 'tower' | 'office' | 'vs';
  x: number;
  w: number;
  h: number;
  tone: number;
  tanks: number;
  win: [number, number][];
};

const shade = (col: string, k: number) => mix(col, '#000000', k);

/** Whether a window is lit, from its own threshold and the time of day. */
const winLit = (wv: [number, number], dark: number) =>
  wv[0] < dark * 0.62 - 0.04;

const DAY: Record<'apt' | 'tower' | 'office', string[]> = {
  apt: ['#E4D6C1', '#D6C6AF', '#EBDFCC'],
  tower: ['#6F92B8', '#7E9EC2', '#5E84AE'],
  office: ['#C2BCCD', '#B4ADC2', '#CFC9D8'],
};

/** What every building's facade draw needs for this frame. */
type Facade = {
  b: Near;
  y: number;
  base: number;
  body: string;
  dark: number;
  skyT: string;
  now: number;
};

/** An apartment block: small windows, water tanks and a stairwell on the roof. */
const apartment = (c: Ctx, { b, y, base, body, dark, skyT }: Facade) => {
  const off = mix('#3C4656', skyT, 0.3 * (1 - dark));
  let k = 0;
  for (let wy = y + 4; wy < base - 5; wy += 6) {
    R(c, b.x + 1, wy + 3, b.w - 2, 1, shade(body, 0.25));
    for (let wx = b.x + 3; wx < b.x + b.w - 4; wx += 5) {
      const wv = b.win[k++ % 400];
      const warm = wv[1] > 0.5 ? '#FFD978' : '#FFB75A';
      R(c, wx, wy, 3, 2, winLit(wv, dark) ? warm : off);
    }
  }
  for (let t = 0; t < b.tanks; t++) {
    const tx = b.x + 3 + t * 6;
    if (tx + 4 > b.x + b.w - 2) break;
    R(c, tx, y - 4, 4, 4, '#26262C');
    R(c, tx, y - 4, 4, 1, '#3E3E48');
  }
  R(c, b.x + b.w - 9, y - 3, 5, 3, shade(body, 0.1));
};

/** A glass tower: a fine window grid with a glint, and a blinking aerial. */
const tower = (c: Ctx, { b, y, base, dark, skyT, now }: Facade) => {
  const glass = mix(mix('#A9CBEA', skyT, 0.3), '#1D2436', dark);
  let k = 0;
  for (let wy = y + 3; wy < base - 4; wy += 4)
    for (let wx = b.x + 2; wx < b.x + b.w - 3; wx += 3) {
      const wv = b.win[k++ % 400];
      const gp = ((wx - b.x) * 2 + (wy - y) + 600) % 46;
      const pane = gp < 5 && dark < 0.5 ? '#EAF5FF' : glass;
      R(c, wx, wy, 2, 3, winLit(wv, dark) ? '#FFE2A0' : pane);
    }
  R(c, (b.x + b.w / 2) | 0, y - 8, 1, 8, '#4A4656');
  if (((now / 700) | 0) % 2) R(c, (b.x + b.w / 2) | 0, y - 9, 1, 1, '#FF4040');
};

/** An office: ribbon windows and a coloured sign on the roof. */
const office = (c: Ctx, { b, y, base, dark, skyT }: Facade) => {
  const band = mix(mix('#8FB4D6', skyT, 0.25), '#1E2333', dark);
  let k = 0;
  for (let wy = y + 4; wy < base - 5; wy += 5) {
    R(c, b.x + 2, wy, b.w - 5, 2, band);
    for (let wx = b.x + 2; wx < b.x + b.w - 3; wx += 4)
      if (winLit(b.win[k++ % 400], dark)) R(c, wx, wy, 3, 2, '#FFE6A8');
  }
  R(c, b.x + 3, y - 5, 8, 5, T.acc);
  R(c, b.x + 4, y - 4, 6, 1, mix(T.acc, '#FFFFFF', 0.5));
};

const FACADES = { apt: apartment, tower, office };

/** A building's wall in its day colour, tinted by the sky and darkened at night. */
const wallColour = (day: string, skyB: string, dark: number) =>
  mix(mix(day, skyB, 0.12), mix(T.deep, '#1C1626', 0.4), dark * 0.82);

/** Draw the near row of buildings standing on `base`. */
export function drawNearRow(
  c: Ctx,
  near: Near[],
  base: number,
  now: number,
  dark: number,
  skyT: string,
  skyB: string,
) {
  for (const b of near) {
    if (b.type === 'vs') {
      drawVS(c, b, base, dark);
      continue;
    }
    const y = base - b.h;
    const body = wallColour(DAY[b.type][(b.tone * 3) | 0], skyB, dark);
    R(c, b.x, y, b.w, b.h, body);
    R(c, b.x + b.w - 3, y, 3, b.h, shade(body, 0.18));
    R(c, b.x, y, b.w, 1, mix(body, '#FFFFFF', 0.25));
    FACADES[b.type](c, { b, y, base, body, dark, skyT, now });
  }
}

/** Width and height ranges per building type: [min w, w spread, min h, h spread]. */
const SIZE: Record<
  'apt' | 'tower' | 'office',
  [number, number, number, number]
> = {
  apt: [22, 14, 26, 24],
  tower: [16, 12, 44, 24],
  office: [26, 16, 32, 26],
};

/**
 * Lay out the near row across `w`: apartment blocks, towers and offices,
 * with Vidhana Soudha a little right of the middle. `r` is the scene's
 * seeded random, so the row is the same on every visit.
 */
export function makeNearRow(r: () => number, w: number, base: number): Near[] {
  const near: Near[] = [];
  const vsX = Math.round(w * 0.6);
  let x = -6;
  while (x < w + 6) {
    if (x > vsX - 50 && x < vsX + 10 && !near.some((b) => b.type === 'vs')) {
      near.push({ type: 'vs', x, w: 86, h: 34, tone: 0, tanks: 0, win: [] });
      x += 88;
      continue;
    }
    const kind = r();
    const type = kind < 0.42 ? 'apt' : kind < 0.72 ? 'tower' : 'office';
    const [w0, ws, h0, hs] = SIZE[type];
    const bw = w0 + ((r() * ws) | 0);
    const bh = h0 + ((r() * hs) | 0);
    near.push({
      type,
      x,
      w: bw,
      h: Math.min(bh, base - 22),
      tone: r(),
      tanks: 1 + ((r() * 3) | 0),
      win: Array.from({ length: 400 }, () => [r(), r()] as [number, number]),
    });
    x += bw + 1 + ((r() * 3) | 0);
  }
  return near;
}
