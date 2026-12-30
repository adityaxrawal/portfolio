import { R, type Ctx } from '../pixel';

import type { Facing } from './grid';
import { PAL } from './sprites';

/** The four shades of a tube of cloth: its outline, shadow, body and the light along its front. */
export type Shades = readonly [
  out: string,
  dark: string,
  base: string,
  light: string,
];

/** His jeans and sleeves, near side and far side; the far side sits in his own shadow. */
export const JEANS: Shades = [PAL.O, PAL.K, PAL.J, PAL.I];
export const JEANS_FAR: Shades = [PAL.O, '#1F2939', PAL.K, PAL.J];
export const SLEEVE: Shades = [PAL.O, PAL.N, PAL.n, PAL.v];
export const SLEEVE_FAR: Shades = [PAL.O, PAL.V, PAL.N, PAL.n];
export const CUFF: Shades = [PAL.O, PAL.K, PAL.C, PAL.c];

/** One straight piece of a limb, from (x0, y0) to (x1, y1), `w` pixels thick. */
export type Seg = readonly [
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
];

type Tube = {
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  len2: number;
  r: number;
  /** The unit normal on the side that faces forward (+x) and so catches the light; a level tube is lit along its top. */
  fx: number;
  fy: number;
};

const tubeOf = ([x0, y0, x1, y1, w]: Seg): Tube => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy || 1;
  const len = Math.sqrt(len2);
  const back = -dy < 0 || (dy === 0 && dx > 0);
  return {
    x0,
    y0,
    dx,
    dy,
    len2,
    r: w / 2,
    fx: (back ? dy : -dy) / len,
    fy: (back ? -dx : dx) / len,
  };
};

/** The colour of the pixel centred at (cx, cy): outline, shadow, body or light, or null outside the tube. */
function shadeAt(t: Tube, cx: number, cy: number, sh: Shades, fill: boolean) {
  const k = Math.max(
    0,
    Math.min(1, ((cx - t.x0) * t.dx + (cy - t.y0) * t.dy) / t.len2),
  );
  const ox = cx - (t.x0 + t.dx * k);
  const oy = cy - (t.y0 + t.dy * k);
  const d = Math.hypot(ox, oy);
  if (!fill) return d <= t.r + 1 ? sh[0] : null;
  if (d > t.r) return null;
  const side = (ox * t.fx + oy * t.fy) / (t.r || 1);
  if (side > 0.4) return sh[3];
  return side < -0.45 ? sh[1] : sh[2];
}

/** Paint one tube's outline (`fill` false) or its body (`fill` true). */
function paintTube(
  c: Ctx,
  x: number,
  y: number,
  f: Facing,
  seg: Seg,
  sh: Shades,
  fill: boolean,
) {
  const t = tubeOf(seg);
  const [x0, y0, x1, y1] = seg;
  const pad = t.r + 1;
  for (
    let py = Math.floor(Math.min(y0, y1) - pad);
    py <= Math.ceil(Math.max(y0, y1) + pad);
    py++
  )
    for (
      let px = Math.floor(Math.min(x0, x1) - pad);
      px <= Math.ceil(Math.max(x0, x1) + pad);
      px++
    ) {
      const col = shadeAt(t, px + 0.5, py + 0.5, sh, fill);
      if (col) R(c, f > 0 ? x + px : x - px, y + py, 1, 1, col);
    }
}

/**
 * Draw limbs as round-ended tubes in his own pixels, all outlines first and
 * then all fills, so a bent arm or leg reads as one piece with no seam at the
 * joint. Each tube is lit from the side he faces. Points are relative to
 * (x, y) and mirrored when he faces left.
 */
export function tubes(
  c: Ctx,
  x: number,
  y: number,
  f: Facing,
  segs: readonly Seg[],
  sh: Shades,
) {
  for (const seg of segs) paintTube(c, x, y, f, seg, sh, false);
  for (const seg of segs) paintTube(c, x, y, f, seg, sh, true);
}
