import type { Ctx } from '../pixel';

import {
  drawCupIn,
  drawSleeve,
  drawSteam,
  steamOverCup,
  type ArmAt,
  type P,
} from './arm';
import { drawGrid, type Facing } from './grid';
import { tubes, SLEEVE, type Shades } from './limbs';
import type { ArmKey } from './motion';
import type { Frame } from './rig';
import {
  BAG,
  BAG_FRONT,
  DESK_CUP,
  EYES_DOWN,
  EYES_SHUT,
  HAND,
  HAND_FAR,
  LAPTOP,
  LAPTOP_SHUT,
  PAL,
  SITTING,
} from './sprites';

/**
 * Where he sits: on the bench on the work walk, or at his desk in the footer.
 * It is the same body, the same arms and the same sip in both; only where
 * his cup and his bag are set down differs.
 */
type Place = 'bench' | 'desk';

/** The middle of the base of his cup and his bag where each is set down, in his own pixels. */
const PLACES: Readonly<Record<Place, { cup: P; bag: P }>> = {
  // on the wooden bench slat beside his hip (clear of his jeans), and his front-facing pack further left
  bench: { cup: [-17, -28], bag: [-33, -28] },
  // on the desk just past the laptop, and on the floor by the chair
  desk: { cup: [31, -37], bag: [-25, 0] },
};

/** His bag on his back as he sits down (hugging his straight back just like in STAND), and lifted off it. */
const BAG_WORN: P = [-12, -39];
const BAG_LIFT: P = [-23, -36];

/** His near shoulder and the lens of his glasses. */
const SHOULDER: P = [3, -60];
const EYE: P = [12, -81];

/** His laptop's front bottom corner on his lap (level with the desk top), and his hands on its keys. */
const LAPTOP_AT: P = [6, -37];
const NEAR_HAND: P = [12, -43];
const FAR_HAND: P = [17, -43];
/** Typing: his elbow tucked at his side, his forearm level out to the keys. */
const TYPE: ArmAt = { elbow: [1, -46], wrist: NEAR_HAND, cup: 'none' };

/**
 * Where his near arm goes for each beat, sitting at `place`. Every elbow is
 * tuned by hand as a monotonic hinge arc so the upper arm stays calm while
 * the forearm pivots smoothly around it — zero sudden flips or jumps.
 * From his chest up to his lips (`hold → mid → raise → sip`), both places
 * share the exact same smooth human curve.
 */
function armsAt(place: Place): Readonly<Partial<Record<ArmKey, ArmAt>>> {
  const carry: ArmAt =
    place === 'bench'
      ? { elbow: [0, -48], wrist: [3, -43], cup: 'up' }
      : { elbow: [6, -47], wrist: [19, -46], cup: 'up' };
  const lower: ArmAt =
    place === 'bench'
      ? { elbow: [-2, -48], wrist: [-6, -39], cup: 'up' }
      : { elbow: [11, -47], wrist: [24, -45], cup: 'up' };
  const lift: ArmAt =
    place === 'bench'
      ? { elbow: [-4, -47], wrist: [-14, -35], cup: 'up' }
      : { elbow: [14, -46], wrist: [28, -43], cup: 'up' };
  const reach: ArmAt =
    place === 'bench'
      ? { elbow: [-4, -47], wrist: [-13, -40], cup: 'none' }
      : { elbow: [14, -47], wrist: [27, -47], cup: 'none' };
  return {
    type: TYPE,
    rest: { elbow: [0, -47], wrist: [8, -41], cup: 'none' },
    reach,
    lift,
    lower,
    carry,
    hold: { elbow: [0, -47], wrist: [13, -46], cup: 'up' },
    mid: { elbow: [4, -48], wrist: [16, -53], cup: 'up' },
    raise: { elbow: [9, -51], wrist: [20, -60], cup: 'up' },
    sip: { elbow: [14, -55], wrist: [23, -66], cup: 'tip' },
    bag_grab: { elbow: [-2, -48], wrist: [-11, -50], cup: 'none' },
    bag_lift: { elbow: [-8, -48], wrist: [-20, -48], cup: 'none' },
    bag_set: { elbow: [-12, -50], wrist: [-26, -46], cup: 'none' },
  };
}
export const SEAT_ARMS: Readonly<
  Record<Place, Readonly<Partial<Record<ArmKey, ArmAt>>>>
> = { bench: armsAt('bench'), desk: armsAt('desk') };

/** The webbing of his backpack's strap. */
const STRAP: Shades = [PAL.O, PAL.Q, PAL.p, PAL.r];

/**
 * How far each hand is lifted off the keys in each typing drawing: his
 * hands take turns, one tapping while the other rises; 2 is both at rest.
 */
const TAP: Readonly<Record<0 | 1 | 2, readonly [near: number, far: number]>> = {
  0: [0, -1],
  1: [-1, 0],
  2: [0, 0],
};

/** His bag: exact side-profile pack on his back or while lifting, and larger front-facing pack once set down at `place`. */
function drawBag(
  c: Ctx,
  fr: Frame,
  place: Place,
  x: number,
  y: number,
  f: Facing,
) {
  const at =
    fr.bag === 'on'
      ? BAG_WORN
      : fr.bag === 'lift'
        ? BAG_LIFT
        : PLACES[place].bag;
  const sprite = fr.bag === 'off' ? BAG_FRONT : BAG;
  drawGrid(c, sprite, x + at[0] * f, y + at[1], f);
}

/** His backpack's strap, hugging over his near shoulder and down his chest. */
function drawStrap(c: Ctx, x: number, y: number, f: Facing) {
  tubes(
    c,
    x,
    y,
    f,
    [
      [-6, -67, -1, -68, 2],
      [-1, -68, 6, -63, 2],
      [6, -63, 9, -53, 2],
    ],
    STRAP,
  );
}

/** His hands on the keys in typing drawing `keys`: the far hand behind, then his near arm out to its hand. */
function drawKeys(c: Ctx, x: number, y: number, f: Facing, keys: 0 | 1 | 2) {
  const [near, far] = TAP[keys];
  drawGrid(c, HAND_FAR, x + FAR_HAND[0] * f, y + FAR_HAND[1] + far, f);
  const wrist: P = [NEAR_HAND[0], NEAR_HAND[1] + near];
  drawSleeve(c, SHOULDER, { ...TYPE, wrist }, x, y, f, SLEEVE);
  drawGrid(c, HAND, x + wrist[0] * f, y + wrist[1], f);
}

/**
 * Him sitting at `place`, his soles on row `y`, back to front: his bag, his
 * body, the bag's strap, his eyes, the laptop and his hands on it, the cup
 * where it stands, his near arm with the cup in hand, and the steam.
 */
export function drawSeated(
  c: Ctx,
  fr: Frame,
  place: Place,
  x: number,
  y: number,
  f: Facing,
) {
  const at = fr.arm === 'type' ? null : (SEAT_ARMS[place][fr.arm] ?? null);
  drawBag(c, fr, place, x, y, f);
  drawGrid(c, SITTING, x, y, f);
  if (fr.bag === 'on') drawStrap(c, x, y, f);
  const eyes =
    fr.eyes === 'shut' ? EYES_SHUT : fr.eyes === 'down' ? EYES_DOWN : null;
  if (eyes) drawGrid(c, eyes, x + EYE[0] * f, y + EYE[1], f);
  if (fr.lid !== 'away') {
    const [lx, ly] = LAPTOP_AT;
    drawGrid(
      c,
      fr.lid === 'open' ? LAPTOP : LAPTOP_SHUT,
      x + lx * f,
      y + ly,
      f,
    );
    // his far hand waits on the keys while the near one has the cup
    if (at) drawGrid(c, HAND_FAR, x + FAR_HAND[0] * f, y + FAR_HAND[1], f);
    else drawKeys(c, x, y, f, fr.lid === 'open' ? fr.keys : 2);
  }
  const [cx, cy] = PLACES[place].cup;
  const cupDown = !at || at.cup === 'none';
  if (cupDown) drawGrid(c, DESK_CUP, x + cx * f, y + cy, f);
  if (at) {
    drawSleeve(c, SHOULDER, at, x, y, f, SLEEVE);
    if (at.cup === 'none') {
      // Flip the hand when reaching behind him so his fingers face the cup or bag.
      const hf: Facing = at.wrist[0] < SHOULDER[0] ? (-f as Facing) : f;
      drawGrid(c, HAND, x + at.wrist[0] * f, y + at.wrist[1], hf);
    } else drawCupIn(c, at, x, y, f);
  }
  if (fr.steam < 0) return;
  // steam rises from the cup where it stands, or from his hand as he holds it at his chest
  const from: P | null = cupDown
    ? [cx, cy - 12]
    : at?.cup === 'up' && fr.arm === 'hold'
      ? steamOverCup(at.wrist)
      : null;
  if (from)
    drawSteam(c, x + from[0] * f, y + from[1], f, fr.steam as 0 | 1 | 2);
}
