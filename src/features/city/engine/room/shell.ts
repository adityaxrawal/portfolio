import { R, mix, type Ctx } from '../pixel';
import { THEME as T } from '../theme';

import type { Room } from './layout';
import { dim } from './light';

/** The wall in the Contact section's navy, with the window cut out of it. */
export function wall(c: Ctx, r: Room) {
  R(c, 0, 0, r.w, r.top - 2, T.deep);
  R(c, 0, r.top - 2, r.x0 - 2, r.h, T.deep);
  R(c, r.x1 + 2, r.top - 2, r.w, r.h, T.deep);
  R(c, 0, r.sill, r.w, r.h, T.deep);
}

/** The wall under the window, lit from the window by day so he stands out against it. */
export function lowerWall(c: Ctx, r: Room, skyB: string, dark: number) {
  const lit = mix(T.deep, mix('#5A7AB0', skyB, 0.3), 0.42 * (1 - dark));
  R(c, 0, r.sill + 4, r.w, r.floor - r.sill - 6, lit);
  R(c, 0, r.sill + 4, r.w, 1, mix(lit, '#000000', 0.3));
}

/** A white-painted frame with thin bars, a deep sill, and a little glare on the glass. */
export function frame(c: Ctx, r: Room, dark: number) {
  const wood = dim('#D9DEE8', dark, 0.62);
  const shade = mix(wood, '#000000', 0.25);
  R(c, r.x0 - 2, r.top - 2, r.x1 - r.x0 + 4, 2, wood);
  R(c, r.x0 - 2, r.top - 2, 2, r.sill - r.top + 2, wood);
  R(c, r.x1, r.top - 2, 2, r.sill - r.top + 2, wood);
  R(c, r.x0, r.top, r.x1 - r.x0, 1, shade);
  const span = (r.x1 - r.x0) / r.panes;
  for (let i = 1; i < r.panes; i++)
    R(c, Math.round(r.x0 + span * i), r.top, 1, r.sill - r.top, wood);
  // a thin rail across the top light of the panes
  R(c, r.x0, r.top + 6, r.x1 - r.x0, 1, wood);
  // glare: two faint diagonal streaks in each pane
  const glare = `rgba(255,255,255,${(0.1 - dark * 0.06).toFixed(2)})`;
  for (let i = 0; i < r.panes; i++) {
    const px = Math.round(r.x0 + span * i) + 6;
    for (let k = 0; k < 9; k++) {
      R(c, px + k, r.sill - 3 - k, 1, 1, glare);
      R(c, px + k + 3, r.sill - 3 - k, 1, 1, glare);
    }
  }
  const sill = dim('#E6E9F0', dark, 0.62);
  R(c, r.x0 - 4, r.sill, r.x1 - r.x0 + 8, 3, sill);
  R(c, r.x0 - 4, r.sill, r.x1 - r.x0 + 8, 1, mix(sill, '#FFFFFF', 0.35));
  R(c, r.x0 - 4, r.sill + 3, r.x1 - r.x0 + 8, 1, mix(T.deep, '#000000', 0.35));
}

/** Curtains pulled right back to each side, on a rod above the window. */
export function curtains(c: Ctx, r: Room, dark: number) {
  const cloth = dim('#4E6FA8', dark, 0.5);
  const fold = mix(cloth, '#000000', 0.22);
  const lit = mix(cloth, '#FFFFFF', 0.18);
  const metal = dim('#8A8F9C', dark);
  R(c, r.x0 - 9, r.top - 5, r.x1 - r.x0 + 18, 1, metal);
  R(c, r.x0 - 10, r.top - 6, 2, 3, metal);
  R(c, r.x1 + 8, r.top - 6, 2, 3, metal);
  const drape = (x: number, dir: 1 | -1) => {
    for (let y = r.top - 4; y < r.floor - 3; y++) {
      // gathered by a tie just above the sill
      const tie = Math.abs(y - (r.sill - 3));
      const w = tie < 2 ? 4 : 6 + Math.min(1, Math.floor((y - r.top) / 20));
      const x0 = dir > 0 ? x : x - w + 1;
      R(c, x0, y, w, 1, cloth);
      for (let k = 2; k < w; k += 2) R(c, x0 + k, y, 1, 1, fold);
      R(c, dir > 0 ? x0 : x0 + w - 1, y, 1, 1, lit);
    }
    R(c, dir > 0 ? x : x - 4, r.sill - 4, 5, 2, dim('#C9A24A', dark));
  };
  drape(r.x0 - 8, 1);
  drape(r.x1 + 8, -1);
}

/** Daylight through the window onto the floor; warm at sunset, gone at night. */
export function daylight(c: Ctx, r: Room, skyB: string, dark: number) {
  const a = 0.16 * (1 - dark);
  if (a < 0.01) return;
  const col = mix('#FFF4D6', skyB, 0.45);
  c.globalAlpha = a;
  R(c, r.x0 + 10, r.floor, r.x1 - r.x0 - 20, r.h - r.floor, col);
  for (let y = r.sill + 4; y < r.floor - 2; y++) {
    c.globalAlpha = a * 0.5 * (1 - (y - r.sill) / (r.floor - r.sill));
    R(c, r.x0, y, r.x1 - r.x0, 1, col);
  }
  c.globalAlpha = 1;
}

/** The floor, and the skirting board along the wall. */
export function floorboards(c: Ctx, r: Room, dark: number) {
  const wood = dim('#4A3628', dark, 0.5);
  R(c, 0, r.floor, r.w, r.h - r.floor, wood);
  R(c, 0, r.floor, r.w, 1, mix(wood, '#FFFFFF', 0.12));
  for (let x = 6; x < r.w; x += 22)
    R(c, x, r.floor + 2, 1, 3, mix(wood, '#000000', 0.3));
  R(c, 0, r.floor - 2, r.w, 2, mix(T.deep, '#FFFFFF', 0.08));
}
