import { R, type Ctx } from '../pixel';

import { drawGrid, type Facing } from './grid';
import { tubes, type Shades } from './limbs';
import { CUP, CUP_TIP } from './sprites';

/** A point in his own pixels, relative to his body's anchor, as if he faces right. */
export type P = readonly [number, number];

/** Where an arm goes for one beat: optional shoulder shift (for natural leaning), elbow, wrist, and cup. */
export type ArmAt = {
  readonly shoulder?: P;
  readonly elbow: P;
  readonly wrist: P;
  readonly cup: 'up' | 'tip' | 'none';
};

/**
 * The elbow of an arm with an upper arm `upper` and a forearm `fore` long,
 * from `shoulder` to `wrist`, bent down and back the way an arm folds: below
 * an arm held out in front, behind an arm reaching down. A wrist
 * further than the arm can reach gets a straight arm pointing at it.
 */
export function elbowFor(
  shoulder: P,
  wrist: P,
  upper: number,
  fore: number,
): P {
  const [sx, sy] = shoulder;
  const dx = wrist[0] - sx;
  const dy = wrist[1] - sy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  if (len >= upper + fore)
    return [Math.round(sx + ux * upper), Math.round(sy + uy * upper)];
  // how far along the shoulder-wrist line the elbow sits, and how far off it
  const along = (upper * upper - fore * fore + len * len) / (2 * len);
  const off = Math.sqrt(Math.max(0, upper * upper - along * along));
  // of the two sides of the line, the one further down and back
  const [px, py] = uy + ux >= 0 ? [-uy, ux] : [uy, -ux];
  return [
    Math.round(sx + ux * along + px * off),
    Math.round(sy + uy * along + py * off),
  ];
}

/** An arm whose elbow is worked out from its shoulder and wrist. */
export const armTo = (
  shoulder: P,
  wrist: P,
  cup: ArmAt['cup'],
  upper: number,
  fore: number,
  shifted?: boolean,
): ArmAt => ({
  ...(shifted ? { shoulder } : {}),
  elbow: elbowFor(shoulder, wrist, upper, fore),
  wrist,
  cup,
});

/** The sleeve of an arm, shoulder to wrist, as one bent tube. */
export function drawSleeve(
  c: Ctx,
  shoulder: P,
  at: ArmAt,
  x: number,
  y: number,
  f: Facing,
  shades: Shades,
) {
  const [sx, sy] = at.shoulder ?? shoulder;
  const [ex, ey] = at.elbow;
  const [wx, wy] = at.wrist;
  tubes(
    c,
    x,
    y,
    f,
    [
      [sx, sy, ex, ey, 6],
      [ex, ey, wx, wy, 5],
    ],
    shades,
  );
}

/** The cup in his hand at the wrist, upright or tipped to his lips; nothing for an empty hand. */
export function drawCupIn(c: Ctx, at: ArmAt, x: number, y: number, f: Facing) {
  const cup = at.cup === 'tip' ? CUP_TIP : at.cup === 'up' ? CUP : null;
  if (cup) drawGrid(c, cup, x + at.wrist[0] * f, y + at.wrist[1], f);
}

/** Two soft shades of steam, the nearer one brighter. */
const STEAM = ['#EEF2F6', '#C7D0DA'] as const;
/** How far each pixel of a wisp leans from its base, bottom to top, for each of its three drawings. */
const WISP = [
  [0, 1, 1, 0, -1],
  [1, 1, 0, -1, -1],
  [1, 0, -1, -1, 0],
] as const;

/** A thin wisp of steam rising from (x, y), the base, curling as `phase` turns. */
export function drawSteam(
  c: Ctx,
  x: number,
  y: number,
  f: Facing,
  phase: 0 | 1 | 2,
) {
  WISP[phase].forEach((dx, i) => {
    if (i === 0 && phase === 2) return;
    R(c, x + dx * f, y - i, 1, 1, STEAM[i < 3 ? 0 : 1]);
  });
}

/** Steam rises from just above the lid of an upright cup in the hand at `wrist`. */
export const steamOverCup = (wrist: P): P => [wrist[0] + 4, wrist[1] - 11];
