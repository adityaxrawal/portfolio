import { R, disc, mix, type Ctx } from '../pixel';

import { floorShadow } from './furniture';
import type { Room } from './layout';
import { dim } from './light';

/** Shelf book colours matching Aditya's library + colourful paperbacks. */
const SHELF_BOOKS: readonly (readonly [string, number, number])[] = [
  ['#1E5DB0', 3, 8],
  ['#3F6B4F', 3, 7],
  ['#B5452F', 2, 6],
  ['#E3D7B8', 4, 8],
  ['#D9A93F', 2, 7],
  ['#5B6248', 3, 6],
  ['#7A3B2E', 3, 8],
  ['#4E6FA8', 2, 7],
  ['#C46A56', 3, 6],
];

/**
 * Refined boho/Scandinavian woven kilim area rug anchoring the hardwood floor:
 * slate-indigo field, terracotta border, hollow geometric diamonds with warm
 * amber center pips, and soft cream tassel fringes.
 */
export function areaRug(c: Ctx, r: Room, dark: number) {
  const { rugX0: x0, rugX1: x1 } = r.anchors;
  const ry0 = r.floor + 2;
  const rh = Math.min(r.h - ry0 - 1, r.phone ? 13 : 18);
  if (rh < 6 || x1 - x0 < 24) return;

  const base = dim('#243452', dark, 0.45);
  const weave = mix(base, '#FFFFFF', 0.04);
  const border = dim('#A6533E', dark, 0.48);
  const cream = dim('#D9CEB6', dark, 0.48);
  const amber = dim('#D8A852', dark, 0.46);
  const fringe = dim('#C9BCA2', dark, 0.52);

  // Grounding shadow along bottom edge
  R(c, x0, ry0 + rh, x1 - x0, 1, 'rgba(4,7,15,0.34)');

  // Base woven body + subtle horizontal weft lines
  R(c, x0, ry0, x1 - x0, rh, base);
  for (let y = ry0 + 2; y < ry0 + rh - 1; y += 3) {
    R(c, x0 + 4, y, x1 - x0 - 8, 1, weave);
  }
  // Double-framed terracotta border with thin cream inner pinstripe
  R(c, x0 + 2, ry0 + 1, x1 - x0 - 4, 1, border);
  R(c, x0 + 2, ry0 + rh - 2, x1 - x0 - 4, 1, border);
  R(c, x0 + 2, ry0 + 1, 2, rh - 2, border);
  R(c, x1 - 4, ry0 + 1, 2, rh - 2, border);
  R(c, x0 + 5, ry0 + 3, x1 - x0 - 10, 1, cream);
  R(c, x0 + 5, ry0 + rh - 4, x1 - x0 - 10, 1, cream);

  // Crisp hollow geometric diamonds with muted amber centers
  const midY = ry0 + Math.floor(rh / 2);
  if (rh >= 12) {
    for (let dx = x0 + 16; dx < x1 - 14; dx += 20) {
      // Hollow stepped diamond outline
      R(c, dx, midY - 3, 2, 1, cream);
      R(c, dx - 2, midY - 2, 2, 1, cream);
      R(c, dx + 2, midY - 2, 2, 1, cream);
      R(c, dx - 4, midY - 1, 2, 2, cream);
      R(c, dx + 4, midY - 1, 2, 2, cream);
      R(c, dx - 2, midY + 1, 2, 1, cream);
      R(c, dx + 2, midY + 1, 2, 1, cream);
      R(c, dx, midY + 2, 2, 1, cream);
      // Warm amber pip in center
      R(c, dx, midY - 1, 2, 2, amber);
      // Tiny diamond divider dot between motifs
      if (dx + 12 < x1 - 10) R(c, dx + 10, midY, 2, 1, border);
    }
  }

  // Tassel fringes along left & right ends
  for (let fy = ry0 + 1; fy < ry0 + rh; fy += 2) {
    R(c, x0 - 2, fy, 2, 1, fringe);
    R(c, x1, fy, 2, 1, fringe);
  }
}

/** Rolled teal yoga mat resting casually behind the rug edge. */
export function yogaMat(c: Ctx, x: number, y: number, dark: number) {
  const teal = dim('#2E7A74', dark, 0.48);
  const hi = mix(teal, '#FFFFFF', 0.22);
  const strap = dim('#1A1E28', dark, 0.4);
  floorShadow(c, x, y + 3, 18, 1, 0.3);
  R(c, x, y, 16, 4, teal);
  R(c, x, y, 16, 1, hi);
  R(c, x + 15, y, 2, 4, mix(teal, '#000000', 0.25));
  R(c, x + 16, y + 1, 1, 2, mix(teal, '#000000', 0.45));
  // Carrying straps
  R(c, x + 4, y, 1, 4, strap);
  R(c, x + 11, y, 1, 4, strap);
}

/**
 * Tall wooden left-wall bookshelf packed with books, Rubik's cube, mini trophy,
 * cascading pothos plant, stylized framed Bengaluru Metro map, and leaning skateboard.
 */
export function leftWallProps(c: Ctx, r: Room, dark: number) {
  if (!r.anchors.leftWall) return;
  const sx = r.anchors.shelfX;
  const sw = r.anchors.shelfW;
  const sh = Math.min(62, r.floor - r.top - 18);
  const topY = r.floor - sh;
  const wood = dim('#6E472D', dark, 0.5);
  const woodDk = mix(wood, '#000000', 0.36);
  const woodHi = mix(wood, '#FFE8C8', 0.16);
  const back = dim('#362216', dark, 0.56);

  floorShadow(c, sx - 1, r.floor, sw + 4, 2, 0.4);

  // Backboard & outer frame
  R(c, sx, topY, sw, sh, back);
  R(c, sx, topY, 2, sh, wood);
  R(c, sx + sw - 2, topY, 2, sh, woodDk);
  R(c, sx - 1, topY, sw + 2, 2, woodHi);

  // 4 shelves filled with colourful books + bachelor trinkets
  const levels = 4;
  const step = Math.floor((sh - 4) / levels);
  let bookIdx = 0;
  for (let lv = 0; lv < levels; lv++) {
    const sy = topY + 2 + (lv + 1) * step;
    R(c, sx + 1, sy, sw - 2, 2, wood);
    R(c, sx + 1, sy, sw - 2, 1, woodHi);

    let bx = sx + 3;
    if (lv === 0) {
      for (let i = 0; i < 4; i++) {
        const [col, bw, bh] = SHELF_BOOKS[bookIdx++ % SHELF_BOOKS.length];
        R(c, bx, sy - bh, bw, bh, dim(col, dark, 0.48));
        R(c, bx, sy - bh, bw, 1, mix(dim(col, dark, 0.48), '#FFFFFF', 0.2));
        bx += bw + 1;
      }
      // Mini golden trophy
      const gold = dim('#D9A93F', dark, 0.35);
      R(c, sx + sw - 8, sy - 2, 4, 2, dim('#2A2218', dark));
      R(c, sx + sw - 7, sy - 6, 2, 4, gold);
      R(c, sx + sw - 8, sy - 7, 4, 2, mix(gold, '#FFF2B2', 0.25));
    } else if (lv === 1) {
      for (let i = 0; i < 5; i++) {
        const [col, bw, bh] = SHELF_BOOKS[bookIdx++ % SHELF_BOOKS.length];
        R(c, bx, sy - bh, bw, bh, dim(col, dark, 0.48));
        bx += bw + 1;
      }
      // Rubik's cube
      const rx = sx + sw - 7;
      R(c, rx, sy - 4, 4, 4, '#11141B');
      R(c, rx, sy - 4, 1, 1, dim('#D94A38', dark, 0.4));
      R(c, rx + 2, sy - 4, 1, 1, dim('#2F7FD8', dark, 0.4));
      R(c, rx, sy - 2, 1, 1, dim('#E8C538', dark, 0.4));
      R(c, rx + 2, sy - 2, 1, 1, dim('#3FA35C', dark, 0.4));
    } else {
      while (bx < sx + sw - 6) {
        const [col, bw, bh] = SHELF_BOOKS[bookIdx++ % SHELF_BOOKS.length];
        R(c, bx, sy - bh, bw, bh, dim(col, dark, 0.48));
        R(c, bx, sy - bh + 2, bw, 1, 'rgba(255,255,255,0.18)');
        bx += bw + 1;
      }
    }
  }

  // Trailing pothos plant on top of bookshelf
  const px = sx + sw - 8;
  R(c, px, topY - 4, 6, 4, dim('#B05E3C', dark, 0.52));
  disc(c, px + 3, topY - 6, 4, 3, dim('#367850', dark, 0.5));
  disc(c, px + 6, topY - 5, 2, 2, dim('#4E9E6C', dark, 0.5));
  R(c, px + 7, topY - 2, 1, 12, dim('#2E6B48', dark));
  R(c, px + 8, topY + 3, 2, 2, dim('#4E9E6C', dark));
  R(c, px + 6, topY + 7, 2, 2, dim('#3D875C', dark));
  R(c, px + 8, topY + 10, 2, 2, dim('#4E9E6C', dark));

  // Framed stylized Bengaluru Metro Map poster (angled lines, cream mat, wood frame, nail)
  const mx = sx + 3;
  const my = Math.max(r.top + 2, topY - 26);
  if (my + 16 < topY - 2) {
    // Subtle hanging nail & wire
    R(c, mx + 9, my - 2, 2, 1, dim('#9AA2B2', dark));
    R(c, mx + 7, my - 1, 1, 1, 'rgba(200,210,230,0.4)');
    R(c, mx + 12, my - 1, 1, 1, 'rgba(200,210,230,0.4)');
    // Frame & inner cream mat
    R(c, mx, my, 20, 16, dim('#4A3222', dark, 0.42));
    R(c, mx + 1, my + 1, 18, 14, dim('#EDE6D6', dark, 0.46));
    // Inner dark poster header bar ("BLR")
    R(c, mx + 2, my + 2, 16, 2, dim('#1D2638', dark, 0.42));
    // Diagonal/curved Purple Line sweeping west → east
    const purple = dim('#7E3C9C', dark, 0.3);
    R(c, mx + 3, my + 10, 4, 1, purple);
    R(c, mx + 7, my + 9, 5, 1, purple);
    R(c, mx + 12, my + 8, 5, 1, purple);
    // Green Line curving north → south
    const green = dim('#2E8A57', dark, 0.3);
    R(c, mx + 8, my + 5, 1, 3, green);
    R(c, mx + 9, my + 8, 1, 3, green);
    R(c, mx + 10, my + 11, 1, 3, green);
    // Yellow/blue accent line hint
    R(c, mx + 10, my + 12, 5, 1, dim('#D9A93F', dark, 0.35));
    // Crisp station interchange dots
    R(c, mx + 9, my + 9, 2, 1, '#FFFFFF');
    R(c, mx + 9, my + 9, 1, 1, '#D94A38');
    R(c, mx + 4, my + 10, 1, 1, '#1E5DB0');
    R(c, mx + 15, my + 8, 1, 1, '#1E5DB0');
  }

  // Skateboard leaning diagonally against the wall beside the bookshelf
  const bx0 = sx + sw + 2;
  if (bx0 + 6 < r.x0 - 8) {
    const deck = dim('#E09B43', dark, 0.45);
    const grip = dim('#1D212E', dark, 0.35);
    const stripe = dim('#2F7FD8', dark, 0.38);
    const wheel = dim('#F0F3F8', dark, 0.38);
    for (let i = 0; i < 24; i++) {
      const dx = bx0 + Math.floor(i / 6);
      const dy = r.floor - 1 - i;
      R(c, dx, dy, 4, 1, i < 3 || i > 20 ? deck : grip);
      if (i > 4 && i < 19) R(c, dx + 3, dy, 1, 1, stripe);
      if (i > 8 && i < 15) R(c, dx + 2, dy, 1, 1, dim('#D94A38', dark, 0.4));
    }
    // Two visible paired wheels + dark trucks
    R(c, bx0 + 4, r.floor - 5, 2, 2, wheel);
    R(c, bx0 + 7, r.floor - 19, 2, 2, wheel);
    R(c, bx0 + 3, r.floor - 5, 1, 1, '#7D8596');
    R(c, bx0 + 6, r.floor - 19, 1, 1, '#7D8596');
  }
}

/**
 * Right lounge corner: low mid-century coffee table with open half-eaten
 * pizza box, golden pepperoni slice, steaming ceramic mug, and game controller.
 */
export function coffeeTable(c: Ctx, r: Room, dark: number) {
  if (!r.anchors.lounge) return;
  const tx = r.anchors.tableX + 3;
  const ty = r.anchors.tableY;
  const wood = dim('#855436', dark, 0.48);
  const woodHi = mix(wood, '#FFE8C8', 0.26);
  const woodDk = mix(wood, '#000000', 0.36);

  floorShadow(c, tx - 1, ty, 30, 3, 0.36);

  // Sturdy tapered wooden legs
  R(c, tx + 2, ty - 7, 3, 8, woodDk);
  R(c, tx + 23, ty - 7, 3, 8, woodDk);
  // Subtle lower shelf bar connecting legs
  R(c, tx + 4, ty - 3, 20, 1, woodDk);
  // Tabletop slab
  R(c, tx, ty - 9, 28, 3, wood);
  R(c, tx, ty - 9, 28, 1, woodHi);
  R(c, tx, ty - 6, 28, 1, woodDk);

  // Open cardboard pizza box with a crisp cheesy slice peeking out
  const box = dim('#CCA876', dark, 0.46);
  const boxInner = dim('#EAD2AC', dark, 0.46);
  const boxDk = mix(box, '#000000', 0.26);
  R(c, tx + 2, ty - 11, 12, 2, box);
  R(c, tx + 2, ty - 10, 12, 1, boxDk);
  // Lid propped cleanly open
  R(c, tx + 2, ty - 17, 12, 6, box);
  R(c, tx + 3, ty - 16, 10, 4, boxInner);
  // Tiny classic pizza-joint emblem stripe on lid
  R(c, tx + 4, ty - 15, 8, 1, dim('#C24432', dark, 0.38));
  R(c, tx + 5, ty - 13, 6, 1, dim('#3B6E4A', dark, 0.4));
  // Golden triangular slice peeking over front edge with pepperoni dots
  R(c, tx + 4, ty - 12, 7, 1, dim('#F2C24A', dark, 0.35));
  R(c, tx + 5, ty - 11, 5, 1, dim('#F2C24A', dark, 0.35));
  R(c, tx + 6, ty - 12, 1, 1, dim('#B53A2E', dark, 0.36));
  R(c, tx + 9, ty - 12, 1, 1, dim('#B53A2E', dark, 0.36));

  // Game controller resting neatly in the middle
  R(c, tx + 14, ty - 10, 5, 2, dim('#1D2230', dark, 0.34));
  R(c, tx + 14, ty - 9, 1, 1, '#0F121A');
  R(c, tx + 18, ty - 9, 1, 1, '#0F121A');
  R(c, tx + 15, ty - 10, 1, 1, dim('#5CF2D6', dark, 0.3));
  R(c, tx + 17, ty - 10, 1, 1, dim('#F26B5E', dark, 0.3));

  // Steaming ceramic mug (steam animated in animate.ts)
  R(c, tx + 21, ty - 12, 4, 3, dim('#ECE7DD', dark, 0.42));
  R(c, tx + 25, ty - 11, 1, 1, dim('#ECE7DD', dark, 0.42));
  R(c, tx + 22, ty - 12, 2, 1, dim('#6B442A', dark, 0.4));
}

/**
 * Grounded, cozy slouched corduroy beanbag chair with flat seated bottom,
 * vertical rib shading, curved top seam, and a tucked cream throw pillow.
 */
export function beanbag(c: Ctx, r: Room, dark: number) {
  if (!r.anchors.lounge) return;
  const { beanbagX: bx, beanbagY: by } = r.anchors;
  const body = dim('#A24B3B', dark, 0.48);
  const deep = mix(body, '#000000', 0.32);
  const rib = mix(body, '#000000', 0.14);
  const hi = mix(body, '#FFD4BC', 0.24);
  const pillow = dim('#ECE3D2', dark, 0.46);
  const pillowSh = mix(pillow, '#9E8568', 0.3);

  // Firm flat contact shadow grounding the beanbag completely on the floor
  floorShadow(c, bx + 4, by - 1, 29, 3, 0.4);

  // Sculpted teardrop lounge silhouette: flat bottom, plump front seat, tall soft backrest
  R(c, bx + 5, by - 4, 27, 4, deep);
  R(c, bx + 4, by - 8, 29, 5, body);
  R(c, bx + 6, by - 12, 27, 4, body);
  R(c, bx + 13, by - 16, 19, 4, body);
  R(c, bx + 18, by - 20, 13, 4, body);
  R(c, bx + 20, by - 22, 9, 2, body);
  R(c, bx + 22, by - 23, 5, 1, hi);
  // Top sunlit seam & edge rounding
  R(c, bx + 18, by - 20, 4, 1, hi);
  R(c, bx + 13, by - 16, 5, 1, hi);
  R(c, bx + 6, by - 12, 7, 1, hi);
  R(c, bx + 4, by - 8, 2, 1, hi);
  // Subtle corduroy vertical seam ribs
  for (let rx = bx + 9; rx <= bx + 29; rx += 4) {
    R(c, rx, by - 9, 1, 7, rib);
  }
  R(c, bx + 23, by - 19, 1, 10, rib);
  R(c, bx + 27, by - 17, 1, 8, rib);

  // Tucked plush cream throw pillow nestled naturally inside the seat crease
  R(c, bx + 12, by - 14, 6, 1, mix(pillow, '#FFFFFF', 0.26));
  R(c, bx + 11, by - 13, 8, 4, pillow);
  R(c, bx + 12, by - 9, 6, 1, pillowSh);
  R(c, bx + 12, by - 12, 6, 2, mix(pillow, '#D4B48E', 0.28));
}

/** Tall slender tripod warm floor lamp balancing the desk lamp on the right (interactive!). */
export function floorLamp(c: Ctx, r: Room, dark: number, on: boolean) {
  if (!r.anchors.lounge) return;
  const { floorLampX: lx, floorLampY: ly } = r.anchors;
  const wood = dim('#6E4930', dark, 0.45);
  const shade =
    on && dark > 0.12
      ? mix('#FFE0A0', '#E8A85C', 0.25)
      : dim('#C9BFA8', dark, 0.5);
  const shadeEdge = on && dark > 0.12 ? '#FFF6D8' : mix(shade, '#000000', 0.22);

  floorShadow(c, lx - 6, r.floor + 2, 13, 2, 0.34);

  // Tripod legs flaring smoothly to the floor
  for (let i = 0; i < r.floor + 2 - (ly + 8); i++) {
    const spread = Math.floor((i * 5) / Math.max(1, r.floor - ly - 6));
    R(c, lx - spread, ly + 8 + i, 1, 1, wood);
    R(c, lx + spread, ly + 8 + i, 1, 1, wood);
  }
  R(c, lx, ly + 8, 1, r.floor - ly - 6, mix(wood, '#000000', 0.2));

  // Pleated fabric drum shade
  R(c, lx - 6, ly, 13, 8, shade);
  R(c, lx - 5, ly - 1, 11, 1, shadeEdge);
  R(c, lx - 6, ly + 7, 13, 1, on && dark > 0.12 ? '#FFF6D2' : shadeEdge);
  if (on && dark > 0.12) {
    R(c, lx - 4, ly + 2, 9, 4, '#FFF2C6');
  }
}

/**
 * Compact retro matte-slate mini-fridge covered in magnets & sticky notes,
 * topped with a crisp faceted moka pot and interactive vinyl turntable/speaker!
 */
export function miniFridge(c: Ctx, r: Room, dark: number) {
  if (!r.anchors.lounge) return;
  const { fridgeX: fx, fridgeY: fy } = r.anchors;
  const body = dim('#D6DCE4', dark, 0.48);
  const shade = mix(body, '#000000', 0.2);
  const trim = dim('#8C96A8', dark, 0.42);
  const topY = fy - 24;

  floorShadow(c, fx - 1, fy, 24, 3, 0.4);

  // Fridge cabinet
  R(c, fx, topY, 22, 24, body);
  R(c, fx + 19, topY, 3, 24, shade);
  R(c, fx, topY, 22, 1, mix(body, '#FFFFFF', 0.3));
  // Door seam & vertical handles
  R(c, fx, topY + 7, 22, 1, trim);
  R(c, fx + 2, topY + 10, 1, 6, trim);
  R(c, fx + 2, topY + 2, 1, 3, trim);
  // Rubber feet
  R(c, fx + 2, fy - 1, 3, 1, '#1A1E28');
  R(c, fx + 17, fy - 1, 3, 1, '#1A1E28');

  // Magnets & yellow sticky note
  R(c, fx + 6, topY + 10, 4, 4, dim('#F2C94C', dark, 0.35));
  R(c, fx + 7, topY + 10, 1, 1, dim('#D94A38', dark, 0.35));
  R(c, fx + 13, topY + 11, 2, 2, dim('#1E5DB0', dark, 0.35));
  R(c, fx + 12, topY + 15, 3, 2, dim('#2F8C58', dark, 0.35));
  R(c, fx + 7, topY + 17, 2, 2, dim('#7E3C9C', dark, 0.35));

  // Crisp faceted aluminum pixel moka pot
  const al = dim('#9AA6B2', dark, 0.4);
  const alHi = mix(al, '#FFFFFF', 0.38);
  const alDk = mix(al, '#000000', 0.32);
  R(c, fx + 2, topY - 4, 5, 4, al);
  R(c, fx + 3, topY - 4, 1, 4, alHi);
  R(c, fx + 3, topY - 5, 3, 1, alDk);
  R(c, fx + 2, topY - 8, 5, 3, al);
  R(c, fx + 3, topY - 8, 2, 3, alHi);
  R(c, fx + 1, topY - 8, 1, 1, alHi); // spout beak
  R(c, fx + 4, topY - 9, 1, 1, '#1B1B22'); // lid knob
  R(c, fx + 7, topY - 7, 1, 3, '#1B1B22'); // L handle

  // Retro vinyl turntable / speaker on wooden plinth (interactive!)
  const vx = fx + 9;
  const vy = topY - 6;
  R(c, vx, vy, 12, 6, dim('#6B4228', dark, 0.45));
  R(c, vx, vy, 12, 1, mix(dim('#6B4228', dark, 0.45), '#FFE2C2', 0.2));
  R(c, vx + 1, vy + 1, 10, 4, dim('#1A202E', dark, 0.35));
  // Spinning vinyl disc & red center label
  R(c, vx + 2, vy + 2, 5, 2, '#0D1017');
  R(c, vx + 4, vy + 2, 1, 1, dim('#D94A38', dark, 0.32));
  // Tonearm glint
  R(c, vx + 7, vy + 1, 1, 3, '#B5BECB');
  // Speaker grille
  R(c, vx + 9, vy + 2, 2, 2, dim('#4F5869', dark, 0.35));
}

/**
 * Right wall decor: symmetrical mid-century wall clock (hands drawn live in
 * animate.ts), crisp framed #10 football jersey, tall monstera plant, and
 * rounded woven laundry hamper with a draped hoodie.
 */
export function rightWallProps(c: Ctx, r: Room, dark: number) {
  if (!r.anchors.rightWall) return;
  const { clockX: cx, clockY: cy } = r.anchors;

  // Perfectly symmetrical rounded-square mid-century wall clock (13×13)
  const bezel = dim('#4F3424', dark, 0.42);
  const rim = mix(bezel, '#FFE2C2', 0.22);
  const dial = dim('#F0EAE0', dark, 0.46);
  // Outer symmetrical ring
  R(c, cx - 4, cy - 6, 9, 13, bezel);
  R(c, cx - 5, cy - 5, 11, 11, bezel);
  R(c, cx - 6, cy - 4, 13, 9, bezel);
  R(c, cx - 4, cy - 6, 9, 1, rim);
  // Inner crisp cream dial (11×11 rounded)
  R(c, cx - 3, cy - 5, 7, 11, dial);
  R(c, cx - 4, cy - 4, 9, 9, dial);
  R(c, cx - 5, cy - 3, 11, 7, dial);
  // Symmetrical cardinal tick marks (12, 3, 6, 9)
  R(c, cx, cy - 4, 1, 1, '#3A3E4A');
  R(c, cx, cy + 4, 1, 1, '#3A3E4A');
  R(c, cx - 4, cy, 1, 1, '#3A3E4A');
  R(c, cx + 4, cy, 1, 1, '#3A3E4A');

  // Framed #10 football jersey shadowbox beneath the clock
  const jx = cx - 12;
  const jy = cy + 12;
  if (jy + 24 < r.floor - 16) {
    // Sleek walnut outer frame + dark velvet mat
    R(c, jx, jy, 24, 24, dim('#4A3222', dark, 0.42));
    R(c, jx + 1, jy + 1, 22, 22, dim('#141E33', dark, 0.42));
    // Jersey silhouette (clean angled sleeves, connected shoulders, gold trim)
    const kit = dim('#2455A4', dark, 0.36);
    const kitHi = mix(kit, '#8DBBF2', 0.16);
    const gold = dim('#F0C34B', dark, 0.34);
    // Torso
    R(c, jx + 7, jy + 4, 10, 16, kit);
    R(c, jx + 7, jy + 4, 10, 2, kitHi);
    // Connected diagonal sleeves
    R(c, jx + 4, jy + 5, 3, 6, kit);
    R(c, jx + 3, jy + 6, 2, 5, kit);
    R(c, jx + 17, jy + 5, 3, 6, kit);
    R(c, jx + 19, jy + 6, 2, 5, kit);
    // Gold sleeve cuffs & hem stripe
    R(c, jx + 3, jy + 10, 3, 1, gold);
    R(c, jx + 18, jy + 10, 3, 1, gold);
    R(c, jx + 7, jy + 19, 10, 1, gold);
    // Collar V-neck
    R(c, jx + 10, jy + 4, 4, 1, dim('#141E33', dark, 0.42));
    R(c, jx + 11, jy + 5, 2, 1, gold);
    // Razor-sharp centered "10"
    R(c, jx + 9, jy + 9, 1, 6, gold);
    R(c, jx + 8, jy + 10, 1, 1, gold);
    R(c, jx + 8, jy + 14, 3, 1, gold);
    R(c, jx + 12, jy + 9, 3, 6, gold);
    R(c, jx + 13, jy + 10, 1, 4, kit);
  }

  // Tall terracotta snake/monstera floor plant near right curtain
  const px = r.x1 + 11;
  if (px + 6 < r.w) {
    floorShadow(c, px - 5, r.floor + 2, 12, 2, 0.34);
    R(c, px - 4, r.floor - 7, 9, 9, dim('#B05E3C', dark, 0.52));
    R(c, px - 5, r.floor - 8, 11, 2, dim('#D08056', dark, 0.52));
    const leaf1 = dim('#2E6E4A', dark, 0.48);
    const leaf2 = dim('#449464', dark, 0.46);
    R(c, px - 2, r.floor - 20, 2, 12, leaf1);
    R(c, px, r.floor - 24, 2, 16, leaf2);
    R(c, px + 2, r.floor - 18, 2, 10, leaf1);
    R(c, px - 4, r.floor - 15, 2, 7, leaf2);
  }

  // Rounded woven laundry hamper with leather side handles & casual draped hoodie
  const lx = r.w - 22;
  if (lx > r.x1 + 20) {
    const straw = dim('#B89162', dark, 0.48);
    const strawDk = mix(straw, '#000000', 0.28);
    const strawHi = mix(straw, '#FFF2D6', 0.2);
    const handle = dim('#5C3A24', dark, 0.42);
    floorShadow(c, lx - 1, r.floor + 2, 16, 2, 0.36);

    // Tapered woven hamper body
    R(c, lx + 1, r.floor - 11, 12, 13, straw);
    R(c, lx, r.floor - 11, 14, 9, straw);
    // Horizontal & staggered cross-hatch weave
    for (let wy = r.floor - 9; wy < r.floor + 1; wy += 3) {
      R(c, lx + 1, wy, 12, 1, strawDk);
      for (let wx = lx + 2 + (wy % 2) * 2; wx < lx + 12; wx += 4) {
        R(c, wx, wy + 1, 1, 2, strawDk);
      }
    }
    // Rounded braided rim + leather side handles
    R(c, lx - 1, r.floor - 12, 16, 2, strawHi);
    R(c, lx - 1, r.floor - 10, 16, 1, strawDk);
    R(c, lx - 1, r.floor - 8, 1, 3, handle);
    R(c, lx + 14, r.floor - 8, 1, 3, handle);
    // Folded navy hoodie draped naturally over the left rim
    const hoodie = dim('#36558A', dark, 0.44);
    const hoodieHi = mix(hoodie, '#AFC8EE', 0.22);
    R(c, lx + 2, r.floor - 14, 7, 3, hoodie);
    R(c, lx + 3, r.floor - 14, 5, 1, hoodieHi);
    R(c, lx + 1, r.floor - 12, 3, 6, hoodie);
    R(c, lx + 2, r.floor - 11, 1, 4, hoodieHi);
  }
}

/**
 * Classic black-and-white stitched pixel football (soccer ball).
 * Supports vertical offset & spin phase when kicked!
 */
export function drawFootball(
  c: Ctx,
  cx: number,
  groundY: number,
  offsetY: number,
  spin: number,
  dark: number,
) {
  const rad = 5.5;
  const by = groundY - rad + offsetY;
  // Soft elliptical contact shadow shrinks slightly as ball bounces upward
  const lift = Math.max(0, -offsetY);
  const shadowScale = Math.max(0.45, 1 - lift / 26);
  const sw = Math.round(12 * shadowScale);
  c.fillStyle = `rgba(4, 7, 15, ${(0.42 * shadowScale).toFixed(2)})`;
  c.fillRect(Math.round(cx - sw / 2), Math.round(groundY - 1), sw, 3);

  const white = dim('#F4F6F9', dark, 0.42);
  const shade = dim('#B8C2D4', dark, 0.48);
  const panel = dim('#181C26', dark, 0.35);

  disc(c, cx, by, rad, rad, white);
  disc(c, cx + 1.2, by + 1.4, rad - 1.1, rad - 1.2, shade);
  disc(c, cx - 1, by - 1, rad - 1.4, rad - 1.4, white);

  const px = (ang: number, dist: number) => [
    Math.round(cx + Math.cos(ang + spin) * dist),
    Math.round(by + Math.sin(ang + spin) * dist),
  ];

  // Center pentagon
  R(c, Math.round(cx) - 1, Math.round(by) - 1, 3, 2, panel);
  R(c, Math.round(cx), Math.round(by) - 2, 1, 1, panel);

  for (let i = 0; i < 4; i++) {
    const [ox, oy] = px((i * Math.PI) / 2 + 0.4, 4.1);
    R(c, ox - 1, oy - 1, 2, 2, panel);
  }

  R(c, Math.round(cx - 2), Math.round(by - 3), 2, 1, '#FFFFFF');
}
