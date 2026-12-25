import { R, cone, disc, mix, type Ctx } from './pixel';

/** Namma Metro's Purple Line, which runs through MG Road. */
const LINE = '#7E3C9C';

export const COACH = 56;
export const NC = 3;
/** Length of the whole train in pixels, nose included. */
export const TRAIN_LEN = NC * (COACH + 2) + 6;

type Paint = { body: string; bd: string; glass: string; lit: boolean };

/** The coach's shell: body, roof, purple stripes and roof units. */
const shell = (c: Ctx, x0: number, top: number, p: Paint) => {
  R(c, x0, top + 1, COACH, 14, p.body);
  R(c, x0 + 1, top, COACH - 2, 1, p.body);
  R(c, x0, top + 1, COACH, 1, '#FFFFFF');
  R(c, x0, top + 11, COACH, 3, LINE);
  R(c, x0, top + 4, COACH, 1, LINE);
  R(c, x0, top + 14, COACH, 1, p.bd);
  R(c, x0 + 10, top - 2, 10, 2, '#CFCAD6');
  R(c, x0 + 34, top - 2, 10, 2, '#CFCAD6');
};

/** A row of windows, some with a passenger's head in them. */
const windows = (c: Ctx, x0: number, top: number, k: number, p: Paint) => {
  for (let wx = x0 + 3; wx < x0 + COACH - 4; wx += 6) {
    R(c, wx, top + 5, 5, 4, p.lit ? '#FFE6A6' : p.glass);
    if ((wx * 7 + k) % 3 !== 0) continue;
    R(c, wx + 1, top + 7, 2, 2, p.lit ? '#6A4E3A' : '#1E2230');
    R(c, wx + 1, top + 6, 2, 1, p.lit ? '#3A2A22' : '#151820');
  }
};

/** Two sets of doors, slid apart by `o` pixels. */
const doors = (c: Ctx, x0: number, top: number, o: number, p: Paint) => {
  for (const dxo of [14, 38]) {
    R(c, x0 + dxo - o, top + 3, 3, 11, p.bd);
    R(c, x0 + dxo + 3 + o, top + 3, 3, 11, p.bd);
    R(c, x0 + dxo - o + 1, top + 5, 1, 4, p.glass);
    R(c, x0 + dxo + 4 + o, top + 5, 1, 4, p.glass);
    if (o > 0)
      R(c, x0 + dxo + 3 - o, top + 3, o * 2, 11, p.lit ? '#FFF0C4' : '#F6EBD0');
  }
};

/** The two bogies under a coach. */
const bogies = (c: Ctx, x0: number, top: number) => {
  for (const bx of [6, COACH - 16]) {
    R(c, x0 + bx, top + 15, 10, 1, '#2A2632');
    disc(c, x0 + bx + 2, top + 16, 1.4, 1.4, '#1A1820');
    disc(c, x0 + bx + 8, top + 16, 1.4, 1.4, '#1A1820');
  }
};

/** The sloped nose on the last coach, with its headlight. */
const nose = (c: Ctx, fx0: number, top: number, p: Paint) => {
  for (let i = 0; i < 6; i++)
    R(c, fx0, top + 2 + i, 6 - (i < 3 ? 3 - i : 0), 1, p.body);
  R(c, fx0, top + 8, 6, 6, p.body);
  R(c, fx0, top + 11, 6, 3, LINE);
  R(c, fx0 + 1, top + 4, 3, 4, p.glass);
  R(c, fx0 + 5, top + 10, 1, 1, '#FFF6C8');
  if (p.lit) cone(c, fx0 + 6, top + 10, 18, 0.3, '#FFF3C0', 0.4, 'right');
};

/**
 * Draw the train with its left end at `x`, wheels on `trackY`.
 * `dark` 0..1 lights the windows; `door` 0..1 opens the doors.
 */
export function drawMetro(
  c: Ctx,
  x: number,
  trackY: number,
  dark: number,
  door = 0,
) {
  const top = trackY - 16;
  const p: Paint = {
    body: '#E9E6EF',
    bd: '#B7B1C2',
    glass: mix('#334259', '#2A2D3A', dark),
    lit: dark > 0.35,
  };
  const o = Math.round(door * 3);
  for (let k = 0; k < NC; k++) {
    const x0 = Math.round(x) + k * (COACH + 2);
    shell(c, x0, top, p);
    windows(c, x0, top, k, p);
    doors(c, x0, top, o, p);
    bogies(c, x0, top);
    if (k === NC - 1) nose(c, x0 + COACH, top, p);
    if (k > 0) R(c, x0 - 2, top + 5, 2, 8, '#3A3644');
  }
}
