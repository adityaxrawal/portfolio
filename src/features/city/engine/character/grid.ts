import { R, mkCanvas, type Ctx } from '../pixel';

import { PAL } from './sprites';

/** A pixel picture: rows of palette letters ('.' is see-through), drawn with pixel (ax, ay) on its anchor. */
export type Grid = { readonly rows: readonly string[]; ax: number; ay: number };

/** Which way he faces: 1 is right, the way every picture is drawn, and -1 is its mirror. */
export type Facing = 1 | -1;

const widthOf = (g: Grid) => g.rows.reduce((w, r) => Math.max(w, r.length), 0);

/** Draw a grid pixel by pixel with its anchor at (x, y), mirrored when facing left. */
function paintGrid(c: Ctx, g: Grid, x: number, y: number, f: Facing) {
  g.rows.forEach((row, gy) => {
    for (let gx = 0; gx < row.length; gx++) {
      const k = row[gx];
      if (k === '.') continue;
      const v = gx - g.ax;
      R(c, f > 0 ? x + v : x - v, y + gy - g.ay, 1, 1, PAL[k]);
    }
  });
}

/**
 * Each grid is painted once per facing onto its own small canvas, so a frame
 * copies it in one call. Keyed weakly by the grid itself, so nothing here
 * outlives the pictures, and a resize or a new screen pixel ratio never
 * repaints them: they are drawn in his own pixels, not the screen's.
 */
const sprites = new WeakMap<
  Grid,
  Partial<Record<Facing, HTMLCanvasElement | null>>
>();

const spriteOf = (g: Grid, f: Facing) => {
  let both = sprites.get(g);
  if (!both) sprites.set(g, (both = {}));
  if (both[f] === undefined) {
    const w = widthOf(g);
    const cv = mkCanvas(w, g.rows.length);
    const c = cv.getContext('2d') as Ctx | null;
    // Where the browser gives no context, fall back to drawing pixel by pixel.
    if (c) paintGrid(c, g, f > 0 ? g.ax : w - 1 - g.ax, g.ay, f);
    both[f] = c ? cv : null;
  }
  return both[f];
};

/** Draw a grid with its anchor at (x, y), mirrored when facing left. */
export function drawGrid(c: Ctx, g: Grid, x: number, y: number, f: Facing) {
  const sp = spriteOf(g, f);
  if (!sp) return paintGrid(c, g, x, y, f);
  const left = f > 0 ? x - g.ax : x - (sp.width - 1 - g.ax);
  c.drawImage(sp, left, y - g.ay);
}
