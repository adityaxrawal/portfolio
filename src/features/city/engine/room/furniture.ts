import { FINE, SEAT } from '../character';
import { R, disc, mix, type Ctx } from '../pixel';

import type { Room } from './layout';
import { dim } from './light';

/** Three books from his shelf on the site, by spine colour and length: CFA, Linear Algebra, C++. */
const BOOKS: readonly (readonly [string, number])[] = [
  ['#1e5db0', 13],
  ['#3f6b4f', 11],
  ['#b5452f', 12],
];

/** The desk top, in room pixels: level with his lap, so his laptop and his cup sit on it. */
const deskTop = (r: Room) => r.floor - 18;
/** The chair's seat, in room pixels: built to where he sits. */
const seatTop = (r: Room) => r.floor - Math.round(SEAT / FINE);

/** His desk chair, behind him. */
export function chair(c: Ctx, r: Room, dark: number) {
  const x = r.me;
  const seat = seatTop(r);
  const body = dim('#2E3240', dark, 0.4);
  const hi = mix(body, '#FFFFFF', 0.18);
  R(c, x - 11, seat - 17, 4, 15, body);
  R(c, x - 11, seat - 17, 4, 1, hi);
  R(c, x - 9, seat - 2, 2, 3, body);
  R(c, x - 10, seat, 14, 2, body);
  R(c, x - 10, seat, 14, 1, hi);
  R(c, x - 3, seat + 2, 2, r.floor - seat - 4, dim('#7A7F8C', dark));
  R(c, x - 9, r.floor - 2, 14, 1, body);
  for (const wx of [x - 10, x - 3, x + 4])
    R(c, wx, r.floor - 1, 2, 1, '#14161C');
}

/** An open notebook, with a line that climbs and dips across the page. */
function notebook(c: Ctx, nx: number, top: number, dark: number) {
  const paper = dim('#F2ECDD', dark, 0.45);
  R(c, nx, top - 1, 12, 1, paper);
  R(c, nx, top - 2, 12, 1, mix(paper, '#000000', 0.06));
  R(c, nx + 6, top - 2, 1, 2, mix(paper, '#000000', 0.25));
  const ink = dim('#1E5DB0', dark, 0.3);
  [0, 0, 1, 0, 1, 1, 2, 1, 2, 3].forEach((v, i) =>
    R(c, nx + 1 + i, top - 2 - (v > 1 ? 1 : 0), 1, 1, ink),
  );
}

/** His books in a pile. His coffee is the takeaway cup by his laptop. */
function books(c: Ctx, bx: number, top: number, dark: number) {
  let by = top;
  for (const [col, w] of BOOKS) {
    by -= 3;
    const k = dim(col, dark, 0.45);
    R(c, bx, by, w, 3, k);
    R(c, bx, by, w, 1, mix(k, '#FFFFFF', 0.22));
    R(c, bx + w - 1, by + 1, 1, 2, dim('#E8DFC8', dark, 0.5));
  }
}

/** Where the lamp's shade hangs, and the desk top its light falls on. */
export const lampAt = (r: Room) => {
  const top = deskTop(r);
  const lx = r.me + r.desk - 8;
  return { lx, sx: lx - 10, sy: top - 13, top };
};

/** A desk lamp, lit after dusk. */
function lamp(c: Ctx, r: Room, dark: number) {
  const { lx, sx, sy, top } = lampAt(r);
  const metal = dim('#2A2E38', dark, 0.2);
  R(c, lx - 3, top - 1, 7, 1, metal);
  R(c, lx, top - 7, 1, 6, metal);
  for (let i = 0; i < 4; i++) R(c, lx - 1 - i, top - 8 - i, 1, 1, metal);
  R(c, sx, sy, 7, 3, metal);
  R(c, sx + 1, sy, 5, 1, mix(metal, '#FFFFFF', 0.25));
  R(c, sx + 1, sy + 3, 5, 1, dark > 0.25 ? '#FFE6A8' : dim('#C9C2B4', dark));
}

/** The desk in front of him, and what's on it past his laptop and cup: a notebook, his books and the lamp. */
export function desk(c: Ctx, r: Room, dark: number) {
  const x = r.me;
  const top = deskTop(r);
  const wood = dim('#8A5A3A', dark, 0.5);
  R(c, x + 1, top, r.desk, 3, wood);
  R(c, x + 1, top, r.desk, 1, mix(wood, '#FFFFFF', 0.22));
  R(c, x + 1, top + 3, r.desk, 1, mix(wood, '#000000', 0.35));
  R(
    c,
    x + r.desk - 3,
    top + 3,
    3,
    r.floor - top - 3,
    mix(wood, '#000000', 0.15),
  );
  R(c, x + 18, top + 3, 2, r.floor - top - 3, mix(wood, '#000000', 0.3));
  if (!r.phone) notebook(c, x + 23, top, dark);
  books(c, x + (r.phone ? 24 : 38), top, dark);
  lamp(c, r, dark);
}

/** One plant in a clay pot on the sill. */
export function plant(c: Ctx, r: Room, dark: number) {
  const x = r.x1 - 10;
  const y = r.sill;
  R(c, x - 4, y - 6, 9, 6, dim('#A85A3A', dark, 0.6));
  R(c, x - 5, y - 7, 11, 1, dim('#C9774E', dark, 0.6));
  const g = (dx: number, dy: number, rr: number, col: string) =>
    disc(c, x + dx, y - 10 + dy, rr, rr, dim(col, dark));
  g(0, -1, 4, '#2E6B48');
  g(-3, 1, 3, '#3A7D56');
  g(3, 0, 3, '#25583C');
}
