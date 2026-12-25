import { R, mix, seed, text5, textW5, type Ctx } from './pixel';
import { THEME as T } from './theme';

/** One office on the work walk, from the work history data. */
export type Office = {
  name: string;
  kind: 'campus' | 'small' | 'mid' | 'tall';
  w: number;
  h: number;
  col: string;
};

/** Where an office stands this frame, and how lit and how near it is. */
type Spot = {
  o: Office;
  bx: number;
  by: number;
  gy: number;
  dark: number;
  wall: string;
  now: number;
  lit: () => boolean;
};

const WALL_DAY: Record<Office['kind'], string> = {
  tall: '#5F7EA6',
  mid: '#DCD6E3',
  small: '#EADFCB',
  campus: '#DAD5E3',
};

const LIT = '#FFE2A0';
const LIT_WARM = '#FFD27A';

/** Glass that reflects the sky by day and goes dark at night. */
const glassAt = (dark: number, day = '#9EC4E4') => mix(day, '#1C2234', dark);
const edgeAt = (dark: number) => mix('#3A3348', '#0D0A13', dark);

/**
 * One framed window: dark frame, glass with a glint along the top,
 * and a light sill underneath.
 */
const pane = (
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  glass: string,
  frame: string,
  sill: string,
) => {
  R(c, x - 1, y - 1, w + 2, h + 1, frame);
  R(c, x, y, w, h, glass);
  R(c, x, y, w, 1, mix(glass, '#FFFFFF', 0.3));
  R(c, x - 1, y + h, w + 2, 1, sill);
};

/**
 * Walls, shaded side, brand-coloured parapet, stone plinth and a dark
 * outline, shared by every office so the four read as one street.
 */
const shell = ({ o, bx, by, gy, dark, wall }: Spot, c: Ctx) => {
  const edge = edgeAt(dark);
  R(c, bx, by, o.w, o.h, wall);
  R(c, bx + o.w - 5, by, 5, o.h, mix(wall, '#000000', 0.18));
  R(c, bx + o.w - 5, by, 1, o.h, mix(wall, '#000000', 0.26));
  R(c, bx + 1, by + 3, 1, o.h - 6, mix(wall, '#FFFFFF', 0.2));
  // parapet with the company colour
  R(c, bx - 1, by - 1, o.w + 2, 3, o.col);
  R(c, bx - 1, by - 1, o.w + 2, 1, mix(o.col, '#FFFFFF', 0.35));
  R(c, bx, by + 2, o.w, 1, mix(wall, '#000000', 0.28));
  // stone plinth along the footpath
  R(c, bx - 1, gy - 3, o.w + 2, 3, mix('#8C8698', '#2A2532', dark));
  R(c, bx - 1, gy - 3, o.w + 2, 1, mix('#B1ABBD', '#3A3444', dark));
  // outline
  R(c, bx - 1, by - 2, o.w + 2, 1, edge);
  R(c, bx - 2, by - 1, 1, o.h + 1, edge);
  R(c, bx + o.w + 1, by - 1, 1, o.h + 1, edge);
};

/** A low tech campus: two wings of strip windows and a glass atrium. */
const campus = (s: Spot, c: Ctx) => {
  const { o, bx, by, gy, dark, wall, lit } = s;
  const glass = glassAt(dark);
  const frame = mix(wall, '#000000', 0.45);
  const sill = mix(wall, '#FFFFFF', 0.35);
  const aw = 30;
  const ax = (bx + o.w / 2 - aw / 2) | 0;
  for (let y = by + 7; y < gy - 26; y += 10)
    for (let x = bx + 5; x < bx + o.w - 10; x += 9) {
      if (x + 7 > ax - 2 && x < ax + aw + 2) continue;
      pane(c, x, y, 7, 5, lit() ? LIT : glass, frame, sill);
    }
  // ground floor band
  R(c, bx, gy - 21, o.w - 5, 1, mix(wall, '#000000', 0.25));
  for (let x = bx + 5; x < bx + o.w - 10; x += 13) {
    if (x + 9 > ax - 2 && x < ax + aw + 2) continue;
    pane(c, x, gy - 13, 9, 7, lit() ? LIT : glass, frame, sill);
  }
  // the glass atrium, rising above the roof
  const top = by - 10;
  const edge = edgeAt(dark);
  const line = mix('#5E7F9F', '#141A28', dark);
  R(c, ax - 1, top - 1, aw + 2, gy - 20 - top + 1, edge);
  R(c, ax, top, aw, gy - 20 - top, mix('#8DB8DC', '#1E2638', dark));
  for (let y = top + 3; y < gy - 20; y += 5) {
    R(c, ax, y, aw, 1, line);
    for (let x = ax + 2; x < ax + aw - 2; x += 5)
      if (lit()) R(c, x, y + 1, 4, 3, LIT);
  }
  for (let x = ax + 5; x < ax + aw; x += 5)
    R(c, x, top, 1, gy - 20 - top, line);
  // a glint across the glass by day
  if (dark < 0.5)
    for (let i = 0; i < 8; i++) R(c, ax + 3 + i, top + 12 - i, 1, 2, '#E4F2FF');
  R(c, ax - 1, top - 2, aw + 2, 2, o.col);
};

/**
 * A small two-storey office: framed windows with sills, a striped
 * awning over the door and a black water tank on the roof.
 */
const small = (s: Spot, c: Ctx) => {
  const { o, bx, by, gy, dark, wall, lit } = s;
  const glass = glassAt(dark, '#8FB2D2');
  const frame = mix('#6B5440', '#201A16', dark);
  const sill = mix(wall, '#FFFFFF', 0.4);
  const edge = edgeAt(dark);
  for (let y = by + 8; y < gy - 26; y += 13)
    for (let x = bx + 6; x < bx + o.w - 10; x += 11)
      pane(c, x, y, 7, 8, lit() ? LIT_WARM : glass, frame, sill);
  // shop windows either side of the door
  const cx = (bx + o.w / 2) | 0;
  for (const x of [bx + 5, cx + 11])
    pane(c, x, gy - 14, 9, 9, lit() ? LIT_WARM : glass, frame, sill);
  // a striped awning with a scalloped edge
  for (let x = cx - 12; x < cx + 12; x++) {
    const stripe = ((x - cx + 12) >> 2) % 2 ? '#F4F0FA' : o.col;
    R(c, x, gy - 25, 1, 3, stripe);
    if ((x - cx) % 4) R(c, x, gy - 22, 1, 1, stripe);
  }
  R(c, cx - 12, gy - 26, 24, 1, mix(o.col, '#000000', 0.3));
  // the water tank on the roof
  const tx = bx + 8;
  const ty = by - 11;
  R(c, tx + 1, ty + 8, 2, 2, edge);
  R(c, tx + 7, ty + 8, 2, 2, edge);
  R(c, tx, ty + 1, 10, 7, '#1C1C24');
  R(c, tx + 1, ty, 8, 1, '#1C1C24');
  R(c, tx + 3, ty - 1, 4, 1, '#2C2C36');
  R(c, tx + 1, ty + 1, 1, 6, '#3A3A48');
  R(c, tx, ty + 3, 10, 1, '#2A2A34');
  R(c, tx, ty + 6, 10, 1, '#2A2A34');
  // a thin roof railing
  R(c, bx + 22, by - 5, o.w - 26, 1, edge);
  for (let x = bx + 22; x < bx + o.w - 4; x += 6) R(c, x, by - 5, 1, 4, edge);
};

/**
 * A mid-rise: ribbon windows split by mullions, a brand-coloured fin
 * up the front and air conditioners on the roof.
 */
const mid = (s: Spot, c: Ctx) => {
  const { o, bx, by, gy, dark, wall, lit } = s;
  const glass = glassAt(dark);
  const mull = mix('#6C7C90', '#10141E', dark);
  const edge = edgeAt(dark);
  const finX = bx + 9;
  for (let y = by + 6; y < gy - 24; y += 8) {
    R(c, bx + 3, y - 1, o.w - 9, 6, mix(wall, '#000000', 0.12));
    R(c, bx + 3, y, o.w - 9, 4, glass);
    R(c, bx + 3, y, o.w - 9, 1, mix(glass, '#FFFFFF', 0.28));
    for (let x = bx + 3; x < bx + o.w - 6; x += 6) {
      R(c, x, y, 1, 4, mull);
      if (lit()) R(c, x + 1, y + 1, 5, 3, LIT);
    }
  }
  // glass lobby on the ground floor
  R(c, bx + 3, gy - 21, o.w - 9, 18, mix('#7FA8CC', '#1C2436', dark));
  for (let x = bx + 3; x < bx + o.w - 6; x += 7) R(c, x, gy - 21, 1, 18, mull);
  R(c, bx + 3, gy - 22, o.w - 9, 1, mix(wall, '#000000', 0.35));
  // the fin, running past the roof
  const fh = gy - 22 - by + 7;
  R(c, finX - 1, by - 8, 8, fh + 1, edge);
  R(c, finX, by - 7, 6, fh, o.col);
  R(c, finX, by - 7, 1, fh, mix(o.col, '#FFFFFF', 0.3));
  R(c, finX + 5, by - 7, 1, fh, mix(o.col, '#000000', 0.25));
  // two air conditioners on the roof
  for (const ax of [bx + o.w - 30, bx + o.w - 17]) {
    R(c, ax - 1, by - 8, 11, 7, edge);
    R(c, ax, by - 7, 9, 5, mix('#B9BDC8', '#3A3E4C', dark));
    R(c, ax + 1, by - 6, 4, 3, mix('#6E7484', '#22252E', dark));
    R(c, ax + 6, by - 6, 2, 1, mix('#6E7484', '#22252E', dark));
  }
};

/**
 * A glass tower: a curtain wall of small panes that reflects the sky by
 * day, whole floors lit at night, a stepped crown and a blinking mast.
 */
const tall = (s: Spot, c: Ctx) => {
  const { o, bx, by, gy, dark, now } = s;
  const r = seed(o.name.length * 53);
  const base = mix('#86AED6', '#18203A', dark);
  const hi = mix('#CFE4F6', '#24304C', dark);
  const mull = mix('#46607E', '#0E1220', dark);
  let floor = 0;
  for (let y = by + 4; y < gy - 22; y += 5, floor++) {
    // at night, whole floors tend to be lit together
    const busy = r() < 0.4;
    for (let x = bx + 2; x < bx + o.w - 6; x += 4) {
      const band = (x - bx + floor * 3) % 34 < 7;
      let col = band ? hi : base;
      if (dark > 0.45 && (busy ? r() < 0.55 : r() < 0.06)) col = LIT;
      R(c, x, y, 3, 4, col);
    }
    R(c, bx + 1, y + 4, o.w - 6, 1, mull);
  }
  // a double-height lobby
  R(c, bx + 2, gy - 21, o.w - 8, 18, mix('#9CC0E0', '#20283C', dark));
  for (let x = bx + 2; x < bx + o.w - 6; x += 6) R(c, x, gy - 21, 1, 18, mull);
  R(c, bx + 1, gy - 22, o.w - 6, 1, mix('#2F4058', '#0A0D16', dark));
  // a stepped crown and a mast with a red light
  const edge = edgeAt(dark);
  const cx = bx + 8;
  const cw = o.w - 20;
  R(c, cx - 1, by - 7, cw + 2, 6, edge);
  R(c, cx, by - 6, cw, 5, mix('#4C6688', '#141A2A', dark));
  R(c, cx, by - 6, cw, 1, o.col);
  const mx = (cx + cw / 2) | 0;
  R(c, mx, by - 18, 1, 12, edge);
  R(c, mx - 1, by - 13, 3, 1, edge);
  R(c, mx - 1, by - 20, 3, 2, now % 1600 < 800 ? '#FF4B4B' : '#7A2A2A');
};

const BODY: Record<Office['kind'], (s: Spot, c: Ctx) => void> = {
  tall,
  mid,
  small,
  campus,
};

/** The sliding glass door, which opens as the walker comes close. */
const door = ({ o, bx, gy, dark, wall }: Spot, c: Ctx, near: number) => {
  const dw = 14;
  const dx = (bx + o.w / 2 - dw / 2) | 0;
  const open = Math.round(near * 5);
  const glass = mix('#6E8EA8', '#2A3446', dark);
  const shine = mix(glass, '#FFFFFF', 0.3);
  const inside = near > 0.1 ? '#FFF0C4' : mix('#3A4A60', '#1A1E2A', dark);
  R(c, dx - 2, gy - 21, dw + 4, 18, mix(wall, '#000000', 0.35));
  R(c, dx, gy - 19, dw, 16, inside);
  R(c, dx - open, gy - 19, dw / 2, 16, glass);
  R(c, dx + dw / 2 + open, gy - 19, dw / 2, 16, glass);
  R(c, dx - open, gy - 19, dw / 2, 1, shine);
  R(c, dx + dw / 2 + open, gy - 19, dw / 2, 1, shine);
  R(c, dx + dw / 2 - 1, gy - 19, 1, 16, '#2A2632');
};

/** The company's name sign, above the walker's head so he never covers it. */
const sign = ({ o, bx, gy, dark }: Spot, c: Ctx, near: number) => {
  const tw = textW5(o.name) + 8;
  const sx = (bx + o.w / 2 - tw / 2) | 0;
  const sy = gy - 54;
  R(c, sx - 1, sy - 1, tw + 2, 13, edgeAt(1));
  R(c, sx, sy, tw, 11, '#15101C');
  R(c, sx, sy + 10, tw, 1, o.col);
  text5(c, o.name, sx + 4, sy + 2, near > 0.1 ? '#FFFFFF' : '#E8E0F2');
  if (dark <= 0.4) return;
  for (let i = 0; i < 4; i++)
    R(c, (sx + 2 + (i * (tw - 4)) / 3) | 0, sy + 12, 1, 1, '#FFE6A8');
};

/**
 * Draw one office with its left edge at `bx` and its base on `gy`.
 * `dark` 0..1 is the time of day; `near` 0..1 is how close the walker is.
 */
export function drawOffice(
  c: Ctx,
  o: Office,
  bx: number,
  gy: number,
  dark: number,
  near: number,
  now = 0,
) {
  const by = gy - o.h;
  const wall = mix(WALL_DAY[o.kind], mix(T.deep, '#1A1622', 0.4), dark * 0.8);
  const r = seed(o.name.length * 31);
  const spot: Spot = {
    o,
    bx,
    by,
    gy,
    dark,
    wall,
    now,
    lit: () => r() < dark * 0.7,
  };
  shell(spot, c);
  BODY[o.kind](spot, c);
  door(spot, c, near);
  sign(spot, c, near);
}
