import { FINE, SEAT } from '../character';
import { R, disc, mix, type Ctx } from '../pixel';

import type { Room } from './layout';
import { dim } from './light';

/** Four books from his shelf, by spine colour and width: CFA, Linear Algebra, C++, Probability. */
const BOOKS: readonly (readonly [string, number])[] = [
  ['#1E5DB0', 14],
  ['#3F6B4F', 12],
  ['#B5452F', 13],
  ['#E3D7B8', 11],
];

/** The desk top, in room pixels: level with his lap, so his laptop and cup sit on it. */
export const deskTop = (r: Room) => r.floor - 18;
/** The chair's seat, in room pixels: built to where he sits. */
const seatTop = (r: Room) => r.floor - Math.round(SEAT / FINE);

/** Grounding contact shadow strip on the floor. */
export function floorShadow(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h = 2,
  alpha = 0.34,
) {
  c.fillStyle = `rgba(4, 7, 15, ${alpha.toFixed(2)})`;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** His ergonomic mesh office chair, behind him, with headrest hint, armrests, and rolling casters. */
export function chair(c: Ctx, r: Room, dark: number) {
  const x = r.me;
  const seat = seatTop(r);
  const frame = dim('#2B3142', dark, 0.44);
  const mesh = dim('#1F2433', dark, 0.46);
  const hi = mix(frame, '#FFFFFF', 0.22);
  const steel = dim('#7D8596', dark, 0.45);

  floorShadow(c, x - 12, r.floor, 20, 2, 0.38);

  // Mesh backrest with slim ergonomic curve & slight headrest top
  R(c, x - 12, seat - 19, 4, 17, frame);
  R(c, x - 11, seat - 17, 2, 13, mesh);
  R(c, x - 12, seat - 21, 5, 2, frame);
  R(c, x - 12, seat - 21, 5, 1, hi);
  // Subtle mesh horizontal ribbing
  for (let my = seat - 15; my < seat - 4; my += 3) {
    R(c, x - 11, my, 2, 1, mix(mesh, '#FFFFFF', 0.08));
  }
  // Lumbar support bracket
  R(c, x - 10, seat - 3, 2, 4, steel);
  // Cushioned seat pan
  R(c, x - 11, seat, 15, 2, frame);
  R(c, x - 11, seat, 15, 1, hi);
  // Armrest post
  R(c, x - 8, seat - 6, 1, 6, frame);
  R(c, x - 10, seat - 6, 5, 1, hi);
  // Gas lift column
  R(c, x - 3, seat + 2, 2, r.floor - seat - 4, steel);
  R(c, x - 3, seat + 2, 1, r.floor - seat - 4, mix(steel, '#FFFFFF', 0.2));
  // 5-star rolling base & casters
  R(c, x - 10, r.floor - 2, 16, 1, frame);
  for (const wx of [x - 11, x - 3, x + 5]) {
    R(c, wx, r.floor - 1, 2, 2, '#11141C');
    R(c, wx, r.floor - 1, 1, 1, '#3B4254');
  }
}

/** An open notebook with a climbing chart curve and a resting pen. */
function notebook(c: Ctx, nx: number, top: number, dark: number) {
  const paper = dim('#F3EDE0', dark, 0.45);
  R(c, nx, top - 1, 13, 1, paper);
  R(c, nx, top - 2, 13, 1, mix(paper, '#000000', 0.08));
  R(c, nx + 6, top - 2, 1, 2, mix(paper, '#000000', 0.28));
  const ink = dim('#1E5DB0', dark, 0.3);
  [0, 0, 1, 0, 1, 1, 2, 1, 2, 3].forEach((v, i) =>
    R(c, nx + 1 + i, top - 2 - (v > 1 ? 1 : 0), 1, 1, ink),
  );
  // Tiny pen resting beside the notebook
  R(c, nx + 11, top - 1, 3, 1, dim('#D9A93F', dark, 0.4));
}

/** His books stacked neatly with spine bands and cream page edges. */
function books(c: Ctx, bx: number, top: number, dark: number) {
  let by = top;
  for (const [col, w] of BOOKS) {
    by -= 3;
    const k = dim(col, dark, 0.46);
    R(c, bx, by, w, 3, k);
    R(c, bx, by, w, 1, mix(k, '#FFFFFF', 0.24));
    R(c, bx + 2, by + 1, 1, 2, mix(k, '#FFFFFF', 0.14));
    R(c, bx + w - 1, by + 1, 1, 2, dim('#EAE0C8', dark, 0.48));
  }
}

/** Sleek, minimal widescreen monitor on a walnut riser; calm sparkline renders in animate.ts. */
function monitor(c: Ctx, r: Room, dark: number) {
  const { monitorX: mx, monitorY: my } = r.anchors;
  const top = deskTop(r);
  const mw = r.phone ? 21 : 26;
  const mh = r.phone ? 12 : 14;
  const bezel = dim('#1F2635', dark, 0.25);
  const edge = mix(bezel, '#9FB4D6', 0.2);
  const stand = dim('#5A6478', dark, 0.3);
  const standHi = mix(stand, '#FFFFFF', 0.2);
  const riser = dim('#6E472D', dark, 0.45);

  const cx = mx + Math.floor(mw / 2);
  // Subtle walnut riser & slim brushed-aluminum stand
  R(c, mx + 3, top - 2, mw - 6, 2, riser);
  R(c, mx + 3, top - 2, mw - 6, 1, mix(riser, '#FFFFFF', 0.18));
  R(c, cx - 1, my + mh, 3, top - 2 - (my + mh), stand);
  R(c, cx - 1, my + mh, 1, top - 2 - (my + mh), standHi);
  R(c, cx - 5, top - 3, 11, 1, stand);

  // Thin minimal outer bezel
  R(c, mx, my, mw, mh, bezel);
  R(c, mx, my, mw, 1, edge);
  R(c, mx + 1, my + 1, mw - 2, mh - 2, '#0A1320');
  // Subtle bottom chin + quiet dim standby dot
  R(c, mx, my + mh - 1, mw, 1, bezel);
  R(c, mx + mw - 3, my + mh - 1, 1, 1, '#4C6B82');
}

/** Where the lamp's shade hangs, and the desk top its light falls on. */
export const lampAt = (r: Room) => {
  const top = deskTop(r);
  const lx = r.me + r.desk - 7;
  return { lx, sx: lx - 10, sy: top - 19, top };
};

/**
 * Unmistakable architect desk lamp with high-contrast brushed-brass stem,
 * connected 2-segment angled arm, and a warm matte-cream dome shade so it
 * stays crisp and readable against both dark night buildings and bright skies.
 */
function lamp(c: Ctx, r: Room, dark: number, on: boolean) {
  const { lx, sx, sy, top } = lampAt(r);
  const lit = on && dark > 0.12;
  const base = dim('#4B5263', dark, 0.2);
  const baseHi = mix(base, '#FFFFFF', 0.28);
  const brass = dim('#C9A45A', dark, 0.2);
  const brassHi = mix(brass, '#FFF0B8', 0.35);
  const shadeBody = lit ? '#EBD8B4' : dim('#B8C0CE', dark, 0.28);
  const shadeHi = lit ? '#FFF6E0' : mix(shadeBody, '#FFFFFF', 0.3);
  const shadeRim = dim('#363E4F', dark, 0.25);

  // Solid weighted base
  R(c, lx - 3, top - 2, 7, 2, base);
  R(c, lx - 2, top - 2, 5, 1, baseHi);

  // Crisp connected brass lower stem (2px wide for unmistakable visibility)
  R(c, lx - 1, top - 11, 2, 9, brass);
  R(c, lx - 1, top - 11, 1, 9, brassHi);

  // Brass elbow pivot joint
  R(c, lx - 2, top - 12, 3, 2, shadeRim);
  R(c, lx - 1, top - 12, 1, 1, brassHi);

  // Connected upper arm angling solidly into the dome shade cap
  for (let i = 0; i < 6; i++) {
    R(c, lx - 2 - i, top - 13 - i, 2, 1, brass);
    R(c, lx - 2 - i, top - 13 - i, 1, 1, brassHi);
  }

  // Sculpted bell/dome shade (clear trapezoidal silhouette with crisp dark rim)
  R(c, sx + 2, sy - 1, 5, 1, shadeRim);
  R(c, sx + 1, sy, 7, 1, shadeHi);
  R(c, sx, sy + 1, 9, 2, shadeBody);
  R(c, sx, sy + 1, 2, 2, shadeHi);
  R(c, sx + 8, sy + 1, 1, 2, mix(shadeBody, '#000000', 0.22));
  R(c, sx, sy + 3, 9, 1, shadeRim);

  // Warm bulb strip nestled cleanly inside the rim
  R(c, sx + 2, sy + 3, 5, 1, lit ? '#FFE9A3' : dim('#7E8494', dark, 0.3));
}

/** Headphones hanging cleanly off a brass hook on the desk's right flank. */
function headphones(c: Ctx, hx: number, hy: number, dark: number) {
  const band = dim('#1D2230', dark, 0.35);
  const pad = dim('#374056', dark, 0.4);
  const acc = dim('#8DBBF2', dark, 0.3);
  // Wall/desk hook
  R(c, hx - 1, hy, 3, 1, dim('#C9A45A', dark, 0.35));
  // Crisp padded U-arch headband
  R(c, hx, hy + 1, 5, 1, band);
  R(c, hx, hy + 2, 1, 4, band);
  R(c, hx + 4, hy + 2, 1, 4, band);
  // Chunky studio earcups
  R(c, hx - 1, hy + 5, 2, 4, pad);
  R(c, hx + 4, hy + 5, 2, 4, pad);
  R(c, hx + 5, hy + 6, 1, 2, acc);
}

/** Coiled power cables and a matte-black surge protector tucked under the desk. */
function underDesk(c: Ctx, r: Room, dark: number) {
  const top = deskTop(r);
  const cord = dim('#161922', dark, 0.25);
  // Subtle hanging cables
  for (let i = 0; i < 6; i++) {
    R(c, r.me + 38 + i, top + 4 + Math.min(3, Math.floor(i / 2)), 1, 1, cord);
  }
  R(c, r.me + 44, top + 6, 1, r.floor - (top + 8), cord);
  // Power strip lying on the floor
  const sx = r.me + 42;
  R(c, sx, r.floor - 2, 12, 2, dim('#232630', dark, 0.3));
  R(c, sx + 1, r.floor - 2, 10, 1, dim('#3B4052', dark, 0.3));
  // Outlets
  for (let ox = sx + 4; ox < sx + 11; ox += 3) {
    R(c, ox, r.floor - 2, 1, 1, '#0F1117');
  }
}

/** Sculpted chunky white-and-navy sneakers kicked askew beneath the desk. */
export function sneakers(c: Ctx, sx: number, sy: number, dark: number) {
  const white = dim('#EEF1F6', dark, 0.46);
  const navy = dim('#1F4E94', dark, 0.44);
  const sole = dim('#9AA4B4', dark, 0.5);
  const lace = dim('#FFFFFF', dark, 0.42);

  floorShadow(c, sx - 1, sy + 1, 15, 2, 0.34);
  // Left sneaker (slightly angled forward-left)
  R(c, sx, sy - 3, 4, 3, navy);
  R(c, sx + 3, sy - 2, 3, 2, white);
  R(c, sx + 1, sy - 3, 2, 1, lace);
  R(c, sx, sy, 6, 1, sole);
  R(c, sx, sy - 1, 6, 1, white);
  // Right sneaker (kicked slightly sideways right)
  R(c, sx + 7, sy - 2, 4, 2, navy);
  R(c, sx + 10, sy - 1, 3, 2, white);
  R(c, sx + 8, sy - 2, 2, 1, lace);
  R(c, sx + 7, sy + 1, 6, 1, sole);
  R(c, sx + 7, sy, 6, 1, white);
}

/**
 * The upgraded walnut workstation desk: thick solid wood slab, drawer
 * pedestal with brass pulls, hanging headphones, surge protector, open
 * notebook, external candlestick monitor, books stack, and architect lamp.
 */
export function desk(c: Ctx, r: Room, dark: number, deskLampOn: boolean) {
  const x = r.me;
  const top = deskTop(r);
  const wood = dim('#8C5A38', dark, 0.5);
  const woodDk = mix(wood, '#000000', 0.32);
  const woodMid = mix(wood, '#000000', 0.16);
  const woodHi = mix(wood, '#FFE8C8', 0.24);
  const brass = dim('#C9A45A', dark, 0.35);

  floorShadow(c, x + 2, r.floor, r.desk - 1, 2, 0.38);

  // Under-desk cable clutter & power strip
  if (!r.phone) underDesk(c, r, dark);

  // Left structural leg panel
  R(c, x + 16, top + 4, 2, r.floor - top - 4, woodDk);

  // Right 3-drawer pedestal cabinet (wide desktop desk only)
  if (!r.phone && r.desk >= 80) {
    const px = x + r.desk - 18;
    R(c, px, top + 4, 16, r.floor - top - 4, woodMid);
    R(c, px, top + 4, 1, r.floor - top - 4, woodDk);
    R(c, px + 15, top + 4, 1, r.floor - top - 4, woodDk);
    for (let d = 0; d < 3; d++) {
      const dy = top + 5 + d * 4;
      R(c, px + 2, dy, 12, 3, wood);
      R(c, px + 2, dy + 3, 12, 1, woodDk);
      R(c, px + 6, dy + 1, 4, 1, brass);
    }
    headphones(c, x + r.desk - 1, top + 4, dark);
  } else {
    R(c, x + r.desk - 3, top + 4, 3, r.floor - top - 4, woodMid);
  }

  // Thick solid wood desktop slab
  R(c, x + 1, top, r.desk, 3, wood);
  R(c, x + 1, top, r.desk, 1, woodHi);
  R(c, x + 1, top + 3, r.desk, 1, woodDk);

  // Props resting across the desk
  if (!r.phone) notebook(c, x + 22, top, dark);
  if (r.desk >= 60) monitor(c, r, dark);
  if (!r.phone && r.desk >= 82) {
    books(c, x + 64, top, dark);
  } else if (r.phone) {
    // Compact book tucked past the monitor on phone
    R(c, x + 49, top - 2, 7, 2, dim('#1E5DB0', dark, 0.45));
  }
  lamp(c, r, dark, deskLampOn);

  // Kicked-off sneakers sitting forward beneath the desk edge
  if (r.h - r.floor >= 10) {
    sneakers(c, x + 22, r.floor + (r.phone ? 5 : 6), dark);
  }
}

/** Windowsill props: terracotta trailing plant on the right, jar candle & tiny succulent on the left. */
export function sillProps(c: Ctx, r: Room, dark: number) {
  // Right sill: lush terracotta plant positioned cleanly left of the floor lamp shade
  if (!r.phone) {
    const px = r.anchors.lounge ? r.anchors.beanbagX + 2 : r.x1 - 12;
    const py = r.sill;
    R(c, px - 4, py - 6, 9, 6, dim('#B05E3C', dark, 0.56));
    R(c, px - 5, py - 7, 11, 1, dim('#D08056', dark, 0.56));
    const g = (dx: number, dy: number, rr: number, col: string) =>
      disc(c, px + dx, py - 10 + dy, rr, rr, dim(col, dark, 0.52));
    g(0, -2, 4, '#2E6E4A');
    g(-4, 0, 3, '#3D875C');
    g(4, 0, 3, '#24583B');
    g(-1, -4, 3, '#4E9E6C');
    // Delicate trailing vine draping over the wooden sill edge
    R(c, px + 3, py - 5, 1, 7, dim('#2A6443', dark));
    R(c, px + 4, py - 1, 1, 5, dim('#3C8258', dark));
    R(c, px + 3, py + 4, 2, 1, dim('#4E9E6C', dark));
  }

  // Left sill: warm glass jar candle (flame animated in animate.ts) + tiny succulent
  const cx = r.anchors.candleX;
  const cy = r.anchors.candleY;
  // Glass candle jar
  R(c, cx - 2, cy - 4, 4, 4, dim('#D9CBB4', dark, 0.45));
  R(c, cx - 1, cy - 3, 2, 3, dim('#F2DEC0', dark, 0.35));
  R(c, cx - 2, cy - 4, 4, 1, dim('#FFFFFF', dark, 0.45));
  // Tiny cactus / succulent pot right beside the candle
  const sx = cx + 8;
  R(c, sx - 2, cy - 3, 5, 3, dim('#C47A56', dark, 0.55));
  R(c, sx - 3, cy - 4, 7, 1, dim('#E09872', dark, 0.55));
  R(c, sx - 1, cy - 7, 3, 3, dim('#3E8256', dark, 0.5));
  R(c, sx - 2, cy - 6, 1, 2, dim('#4E9E6C', dark, 0.5));
  R(c, sx + 2, cy - 6, 1, 2, dim('#2E6443', dark, 0.5));
}
