import type { Ctx } from '../pixel';

import { drawCupIn, drawSleeve, drawSteam, type ArmAt, type P } from './arm';
import { drawGrid, type Facing } from './grid';
import { CUFF, JEANS, JEANS_FAR, SLEEVE_FAR, tubes, type Seg } from './limbs';
import type { ArmKey } from './motion';
import type { Frame } from './rig';
import { EYES_SHUT, SHOE, SHOE_TIP, STAND, STAND_HOLD } from './sprites';

/** His coffee arm's shoulder while he stands, and the lens of his glasses. */
const SHOULDER: P = [3, -27];
const EYE: P = [6, -43];
/** Just above the lid of the cup he holds low as he walks, where its steam rises from. */
const STEAM_AT: P = [18, -27];

/**
 * Where his coffee arm goes for each beat while he stands or walks; holding
 * it low is the arm drawn in the picture (STAND_HOLD). The arm is his far
 * one, so its sleeve passes behind him and the cup comes in front.
 */
const STAND_ARMS: Readonly<Partial<Record<ArmKey, ArmAt>>> = {
  lift: { elbow: [8, -15], wrist: [12, -23], cup: 'up' },
  raise: { elbow: [8, -19], wrist: [11, -28], cup: 'up' },
  sip: { elbow: [7, -20], wrist: [12, -27], cup: 'tip' },
  toast: { elbow: [10, -22], wrist: [15, -33], cup: 'up' },
};

/**
 * His legs for each of the eight steps of a walk: the thigh's swing and the
 * knee's bend, in degrees, for a leg that starts the cycle stepping forward.
 * The far leg is half a cycle behind.
 */
const GAIT: readonly (readonly [thigh: number, knee: number, toe?: true])[] = [
  [24, 4],
  [14, 14],
  [0, 6],
  [-14, 10],
  [-24, 22, true],
  [-12, 46, true],
  [6, 52],
  [20, 26],
];
const THIGH = 18;
const SHIN = 17;
/** From his ankle down to the ground, through the shoe. */
const ANKLE = 5;
/** How far his hips are above the ground when he stands up straight. */
const HIP = THIGH + SHIN + ANKLE;

const rad = (d: number) => (d * Math.PI) / 180;

/** Hip, knee and ankle of one leg, relative to the hip, for thigh swing `a` and knee bend `k`. */
const legAt = (a: number, k: number, toe = false) => {
  const kx = Math.sin(rad(a)) * THIGH;
  const ky = Math.cos(rad(a)) * THIGH;
  const s = a - k;
  return {
    knee: [kx, ky] as P,
    ankle: [kx + Math.sin(rad(s)) * SHIN, ky + Math.cos(rad(s)) * SHIN] as P,
    toe,
  };
};

/** Legs for walk step `step` (or standing, -1), and how high the hips are so a foot stays on the ground. */
export function legsFor(step: number) {
  const pose = (i: number) =>
    step < 0 ? ([4, 2] as const) : GAIT[(((i % 8) + 8) % 8) as number];
  const near = legAt(...pose(step));
  const far = step < 0 ? legAt(-3, 2) : legAt(...pose(step + 4));
  const lift = THIGH + SHIN - Math.max(near.ankle[1], far.ankle[1]);
  return { near, far, hip: HIP - Math.round(lift) };
}

function drawLeg(
  c: Ctx,
  x: number,
  hipY: number,
  hx: number,
  leg: ReturnType<typeof legAt>,
  far: boolean,
  f: Facing,
) {
  const [kx, ky] = leg.knee;
  const [ax, ay] = leg.ankle;
  // the last few pixels of the shin are the rolled cuff, along the shin
  const sx = ax - kx;
  const sy = ay - ky;
  const sl = Math.hypot(sx, sy) || 1;
  const cx = ax - (sx / sl) * 3;
  const cy = ay - (sy / sl) * 3;
  const segs: Seg[] = [
    [hx, -2, hx + kx, ky, 9],
    [hx + kx, ky, hx + cx, cy, 8],
  ];
  tubes(c, x, hipY, f, segs, far ? JEANS_FAR : JEANS);
  tubes(c, x, hipY, f, [[hx + cx, cy, hx + ax, ay - 1, 9]], CUFF);
  const shoe = leg.toe ? SHOE_TIP : SHOE;
  drawGrid(c, shoe, x + Math.round(hx + ax) * f, hipY + Math.round(ay), f);
}

/**
 * Him standing or walking at `x`, his soles on row `y`: the far leg, the
 * near leg, the coffee arm's sleeve behind him, his body, and the cup.
 */
export function drawStanding(
  c: Ctx,
  fr: Frame,
  x: number,
  y: number,
  f: Facing,
) {
  const legs = legsFor(fr.step);
  const hipY = y - legs.hip;
  drawLeg(c, x, hipY, -2, legs.far, true, f);
  drawLeg(c, x, hipY, 1, legs.near, false, f);
  const by = hipY - 1;
  const at = fr.arm === 'hold' ? null : (STAND_ARMS[fr.arm] ?? null);
  if (at) drawSleeve(c, SHOULDER, at, x, by, f, SLEEVE_FAR);
  drawGrid(c, STAND, x, by, f);
  if (fr.eyes === 'shut')
    drawGrid(c, EYES_SHUT, x + EYE[0] * f, by + EYE[1], f);
  if (!at) drawGrid(c, STAND_HOLD, x, by, f);
  else drawCupIn(c, at, x, by, f);
  if (fr.steam >= 0 && !at)
    drawSteam(
      c,
      x + STEAM_AT[0] * f,
      by + STEAM_AT[1],
      f,
      fr.steam as 0 | 1 | 2,
    );
}
