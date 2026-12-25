import { R, ctx2d, mix, mkCanvas, type Ctx, resetFill } from './pixel';
import { THEME as T } from './theme';

type TreePx = [number, number, number, boolean];
export type Tree = {
  x: number;
  s: number;
  px: TreePx[];
  ph: number;
  trunk: number;
  cv?: HTMLCanvasElement;
  key?: string;
  ox: number;
  oy: number;
};

export const makeTree = (r: () => number, x: number): Tree => {
  const s = 6 + ((r() * 3) | 0);
  const blobs: [number, number, number][] = [
    [0, 0, s],
    [-s * 0.7, s * 0.25, s * 0.72],
    [s * 0.7, s * 0.2, s * 0.7],
    [-s * 0.3, -s * 0.45, s * 0.62],
    [s * 0.35, -s * 0.4, s * 0.6],
  ];
  const px: TreePx[] = [];
  for (let y = (-s * 1.4) | 0; y <= s * 1.1; y++)
    for (let xx = (-s * 1.6) | 0; xx <= s * 1.6; xx++) {
      let best: { d: number; nx: number; ny: number } | null = null;
      for (const [bx, by, br] of blobs) {
        const d = Math.hypot(xx - bx, y - by) / br;
        if (d <= 1 && (!best || d < best.d))
          best = { d, nx: (xx - bx) / br, ny: (y - by) / br };
      }
      if (!best) continue;
      const l = -0.6 * best.nx - 0.8 * best.ny + (r() - 0.5) * 0.5;
      px.push([
        xx,
        y,
        l > 0.45 ? 0 : l > 0 ? 1 : l > -0.45 ? 2 : 3,
        r() < 0.22,
      ]);
    }
  return { x, s, px, ph: r() * 6, trunk: s + 4, ox: 0, oy: 0 };
};

/** A blossom tree, cached per darkness level, swaying row by row. */
export const drawTree = (
  c: Ctx,
  base: number,
  t: Tree,
  now: number,
  dark: number,
  wind: number,
  /** Draw the crown in one piece, with no sway at all. */
  still = false,
) => {
  const gx = t.x;
  const top = base - t.trunk - t.s;
  R(
    c,
    gx - 1,
    base - t.trunk - 2,
    3,
    t.trunk + 2,
    mix('#5A3A28', '#20141A', dark * 0.6),
  );
  R(
    c,
    gx - 1,
    base - t.trunk - 2,
    1,
    t.trunk + 2,
    mix('#7A5238', '#2A1C22', dark * 0.6),
  );
  for (let i = 0; i < 5; i++) {
    R(c, gx - 2 - i, base - t.trunk - 2 - i, 1, 1, '#5A3A28');
    R(c, gx + 2 + i, base - t.trunk - 3 - i, 1, 1, '#5A3A28');
  }
  const dk = Math.round(dark * 20) / 20;
  const key = String(dk);
  if (t.key !== key || !t.cv) {
    const cols = T.bloom.map((col) => mix(col, T.night, dk * 0.55));
    const leaf = [
      mix('#4E9A55', T.night, dk * 0.6),
      mix('#2F6E3C', T.night, dk * 0.6),
    ];
    t.cv = t.cv ?? mkCanvas(Math.ceil(t.s * 3.4), Math.ceil(t.s * 2.6));
    const cc = ctx2d(t.cv);
    cc.clearRect(0, 0, t.cv.width, t.cv.height);
    resetFill(cc);
    t.ox = Math.ceil(t.s * 1.7);
    t.oy = Math.ceil(t.s * 1.4);
    for (const [x, y, tone, isLeaf] of t.px)
      R(
        cc,
        x + t.ox,
        y + t.oy,
        1,
        1,
        isLeaf && tone > 1 ? leaf[tone - 2] : cols[tone],
      );
    t.key = key;
  }
  const amp = 0.8 + Math.abs(wind) * 6;
  const h = t.cv.height;
  const y0 = top + ((t.s * 0.4) | 0) - t.oy;
  if (still) {
    c.drawImage(t.cv, gx - t.ox, y0);
    return;
  }
  for (let row = 0; row < h; row++) {
    const rel = row / h;
    const sway = Math.round(
      Math.sin(now / 900 + t.ph + row * 0.12) * amp * (1 - rel) +
        wind * 4 * (1 - rel),
    );
    c.drawImage(
      t.cv,
      0,
      row,
      t.cv.width,
      1,
      gx - t.ox + sway,
      y0 + row,
      t.cv.width,
      1,
    );
  }
};
