import { R, mix, type Ctx } from '../pixel';
import { THEME as T } from '../theme';

import type { Room } from './layout';
import { dim } from './light';

/**
 * The room's interior walls with subtle depth, ceiling crown molding, and
 * soft vertical corner shadows so it reads as a real 3D bachelor apartment.
 */
export function wall(c: Ctx, r: Room, skyB = '#182442', dark = 1) {
  const baseWall = mix(T.deep, mix('#233863', skyB, 0.24), 0.34 * (1 - dark));
  // Fill around the window cutout
  R(c, 0, 0, r.w, r.top - 2, baseWall);
  R(c, 0, r.top - 2, r.x0 - 2, r.h, baseWall);
  R(c, r.x1 + 2, r.top - 2, r.w - r.x1 - 2, r.h, baseWall);
  R(c, 0, r.sill, r.w, r.h - r.sill, baseWall);

  // Architectural corner depth shading along the far left & right walls
  for (let i = 0; i < 12; i++) {
    const a = (1 - i / 12) * 0.22;
    c.fillStyle = `rgba(3, 6, 14, ${a.toFixed(3)})`;
    c.fillRect(i, 0, 1, r.h);
    c.fillRect(r.w - 1 - i, 0, 1, r.h);
  }

  // Ceiling trim / crown molding rail right above the curtain rod
  const moldY = Math.max(0, r.top - 9);
  if (moldY > 1) {
    R(c, 0, moldY, r.w, 1, mix(baseWall, '#FFFFFF', 0.14));
    R(c, 0, moldY + 1, r.w, 1, mix(baseWall, '#000000', 0.28));
    // Subtle recessed top cove shadow
    R(c, 0, moldY + 2, r.w, 2, 'rgba(2, 5, 12, 0.22)');
  }
}

/** The wall under the window, softly washed by the sky outside during the day. */
export function lowerWall(c: Ctx, r: Room, skyB: string, dark: number) {
  const lit = mix(T.deep, mix('#4D6EA8', skyB, 0.35), 0.48 * (1 - dark));
  R(c, 0, r.sill + 4, r.w, Math.max(0, r.floor - r.sill - 6), lit);
  // Subtle wainscoting shadow beneath the deep windowsill overhang
  R(c, 0, r.sill + 4, r.w, 1, mix(lit, '#000000', 0.38));
  R(c, 0, r.sill + 5, r.w, 1, 'rgba(0, 0, 0, 0.16)');
  // Thin painted wall dado / trim panel beneath window for architectural polish
  if (r.floor - r.sill > 22) {
    R(c, r.x0, r.sill + 10, r.x1 - r.x0, 1, mix(lit, '#FFFFFF', 0.06));
  }
  // Subtle moonlight / cool city glow reflected on the wall right under the glass
  if (dark > 0.35) {
    c.fillStyle = `rgba(116, 152, 224, ${((dark - 0.3) * 0.09).toFixed(3)})`;
    c.fillRect(
      r.x0,
      r.sill + 5,
      r.x1 - r.x0,
      Math.min(8, r.floor - r.sill - 6),
    );
  }
}

/**
 * Giant architectural window frame: charcoal-steel slim mullions (classic
 * Bengaluru high-rise style), deep warm-white painted sill, diagonal glass
 * glints, and subtle sky-lit edge bevels.
 */
export function frame(c: Ctx, r: Room, dark: number) {
  const steel = dim('#353F54', dark, 0.45);
  const edge = mix(steel, '#AFC4E8', 0.28);
  const deepFrame = mix(steel, '#000000', 0.35);

  // Outer frame surround
  R(c, r.x0 - 3, r.top - 3, r.x1 - r.x0 + 6, 3, steel);
  R(c, r.x0 - 3, r.top - 3, r.x1 - r.x0 + 6, 1, edge);
  R(c, r.x0 - 3, r.top - 3, 3, r.sill - r.top + 3, steel);
  R(c, r.x0 - 1, r.top - 1, 1, r.sill - r.top + 1, edge);
  R(c, r.x1, r.top - 3, 3, r.sill - r.top + 3, steel);
  R(c, r.x1, r.top - 1, 1, r.sill - r.top + 1, edge);
  R(c, r.x0, r.top, r.x1 - r.x0, 1, deepFrame);

  // Vertical mullions dividing the panoramic panes
  const span = (r.x1 - r.x0) / r.panes;
  for (let i = 1; i < r.panes; i++) {
    const mx = Math.round(r.x0 + span * i);
    R(c, mx - 1, r.top, 2, r.sill - r.top, steel);
    R(c, mx, r.top, 1, r.sill - r.top, edge);
  }
  // Thin top transom rail across the upper glass
  R(c, r.x0, r.top + 9, r.x1 - r.x0, 1, steel);
  R(c, r.x0, r.top + 10, r.x1 - r.x0, 1, 'rgba(180,210,255,0.14)');

  // Subtle diagonal glass reflections
  const glare = `rgba(220,236,255,${(0.11 - dark * 0.06).toFixed(2)})`;
  for (let i = 0; i < r.panes; i++) {
    const px = Math.round(r.x0 + span * i) + 7;
    const h = Math.min(20, r.sill - r.top - 16);
    for (let k = 0; k < h; k++) {
      R(c, px + k, r.sill - 4 - k, 1, 1, glare);
      if (k < h - 4) R(c, px + k + 4, r.sill - 4 - k, 1, 1, glare);
    }
  }

  // Deep warm wooden-topped windowsill
  const sillTop = dim('#D9B996', dark, 0.56);
  const sillFront = dim('#A07650', dark, 0.58);
  const sillEdge = mix(sillTop, '#FFF3DF', 0.28);
  R(c, r.x0 - 5, r.sill, r.x1 - r.x0 + 10, 2, sillTop);
  R(c, r.x0 - 5, r.sill, r.x1 - r.x0 + 10, 1, sillEdge);
  R(c, r.x0 - 5, r.sill + 2, r.x1 - r.x0 + 10, 2, sillFront);
  R(c, r.x0 - 5, r.sill + 4, r.x1 - r.x0 + 10, 1, mix(T.deep, '#000000', 0.45));
}

/** Heavy textured navy curtains tied back neatly on each side, suspended from a matte brass rod. */
export function curtains(c: Ctx, r: Room, dark: number) {
  const cloth = dim('#2B436E', dark, 0.44);
  const fold = mix(cloth, '#060B18', 0.32);
  const lit = mix(cloth, '#9FC2F2', 0.2);
  const brass = dim('#C9A45A', dark, 0.38);
  const brassHi = mix(brass, '#FFF0B8', 0.35);

  // Curtain rod & finials
  const rodY = r.top - 5;
  R(c, r.x0 - 11, rodY, r.x1 - r.x0 + 22, 1, brass);
  R(c, r.x0 - 12, rodY - 1, 2, 3, brassHi);
  R(c, r.x1 + 10, rodY - 1, 2, 3, brassHi);

  const drape = (x: number, dir: 1 | -1) => {
    for (let y = rodY + 1; y < r.floor + 2; y++) {
      const tieDist = Math.abs(y - (r.sill - 2));
      const sway = Math.floor((y - rodY) / 26);
      const w = tieDist < 3 ? 5 : 8 + Math.min(2, sway);
      const x0 = dir > 0 ? x : x - w + 1;
      R(c, x0, y, w, 1, cloth);
      for (let k = 2; k < w - 1; k += 2) R(c, x0 + k, y, 1, 1, fold);
      // Window-facing highlight edge
      R(c, dir > 0 ? x0 + w - 1 : x0, y, 1, 1, lit);
    }
    // Curtain rings on the rod
    for (let i = 0; i < 4; i++) {
      R(c, x + dir * (i * 2), rodY, 1, 2, brassHi);
    }
    // Brass tie-back band
    R(c, dir > 0 ? x : x - 6, r.sill - 3, 7, 2, brass);
    R(c, dir > 0 ? x : x - 6, r.sill - 3, 7, 1, brassHi);
    // Soft hem shadow grounding each curtain on the floorboards
    const hemX = dir > 0 ? x : x - 9;
    c.fillStyle = 'rgba(4, 7, 15, 0.35)';
    c.fillRect(hemX, r.floor + 2, 10, 2);
  };
  drape(r.x0 - 10, 1);
  drape(r.x1 + 10, -1);
}

/**
 * Soft daylight/sunset window light wash across the lower wall and floorboards,
 * plus gentle cool moonlight sheen right below the glass at night.
 */
export function daylight(c: Ctx, r: Room, skyB: string, dark: number) {
  const floorH = r.h - r.floor;
  const wallH = Math.max(1, r.floor - r.sill - 4);
  if (dark < 0.85) {
    const strength = 1 - dark;
    const col = mix('#FFF4DC', skyB, 0.38);
    // Smooth vertical fade of sky bounce down the lower wall (zero harsh stripes)
    for (let y = r.sill + 4; y < r.floor; y++) {
      const t = (y - (r.sill + 4)) / wallH;
      c.globalAlpha = 0.09 * strength * (1 - t * 0.65);
      R(c, r.x0, y, r.x1 - r.x0, 1, col);
    }
    // Gentle soft sunlight fade across the upper hardwood boards
    const maxRows = Math.min(floorH - 2, 12);
    for (let dy = 0; dy < maxRows; dy++) {
      c.globalAlpha = 0.08 * strength * (1 - dy / maxRows);
      R(c, r.x0 + 4, r.floor + dy, r.x1 - r.x0 - 8, 1, col);
    }
    c.globalAlpha = 1;
  } else {
    // Night: subtle indigo moonlight wash right below the window glass
    const a = (dark - 0.6) * 0.12;
    c.fillStyle = `rgba(148, 184, 248, ${a.toFixed(3)})`;
    c.fillRect(r.x0 + 4, r.floor + 1, r.x1 - r.x0 - 8, Math.min(floorH - 3, 9));
  }
}

/**
 * Rich perspective hardwood floorboards with plank rows, staggered seams,
 * subtle wood grain, and a crisp painted baseboard skirting.
 */
export function floorboards(c: Ctx, r: Room, dark: number) {
  const baseWood = dim('#5B3F2E', dark, 0.54);
  const plankAlt = mix(baseWood, '#362216', 0.16);
  const plankHi = mix(baseWood, '#E8C59B', 0.12);
  const seam = mix(baseWood, '#0A0604', 0.48);

  // Baseboard skirting where wall meets floor
  const sk = mix(T.deep, '#94ACC8', 0.1);
  R(c, 0, r.floor - 3, r.w, 3, sk);
  R(c, 0, r.floor - 3, r.w, 1, mix(sk, '#FFFFFF', 0.12));
  R(c, 0, r.floor, r.w, 1, 'rgba(0,0,0,0.45)');

  // Floor surface base fill
  R(c, 0, r.floor, r.w, r.h - r.floor, baseWood);

  // Perspective plank rows getting slightly wider toward the viewer
  const rows = [0, 3, 7, 12, 18, 25];
  for (let i = 0; i < rows.length - 1; i++) {
    const y0 = r.floor + rows[i];
    const y1 = Math.min(r.h, r.floor + rows[i + 1]);
    if (y0 >= r.h) break;
    const rh = y1 - y0;
    const step = 28 + i * 8;
    const offset = (i * 15) % step;
    for (let x = -offset; x < r.w; x += step) {
      const idx = Math.abs(Math.floor((x + offset) / step) + i * 3);
      if (idx % 2 === 0) R(c, x, y0, step, rh, plankAlt);
      // Slight wood grain shimmer
      R(c, x + 5, y0 + Math.min(1, rh - 1), Math.max(4, step - 12), 1, plankHi);
      // Vertical seam between boards
      R(c, x, y0, 1, rh, seam);
    }
    // Horizontal plank divider
    R(c, 0, y0, r.w, 1, seam);
    if (y0 + 1 < r.h) R(c, 0, y0 + 1, r.w, 1, 'rgba(255,224,186,0.05)');
  }
}
