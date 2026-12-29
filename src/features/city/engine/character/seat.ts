import type { Ctx } from '../pixel';

import {
  armTo,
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
  // on the seat in front of him by his hip, and behind him
  bench: { cup: [0, -28], bag: [-25, -28] },
  // on the desk past the laptop, and on the floor by the chair
  desk: { cup: [34, -37], bag: [-22, 0] },
};

/** His bag on his back as he sits down, and held up off it as he slips it off. */
const BAG_WORN: P = [-13, -40];
const BAG_LIFT: P = [-23, -40];

/** His near shoulder, the lens of his glasses, and his arm's two lengths. */
const SHOULDER: P = [4, -61];
const EYE: P = [13, -80];
const UPPER = 14;
const FORE = 13;

/** His laptop's front bottom corner on his lap (level with the desk top), and his hands on its keys. */
const LAPTOP_AT: P = [6, -37];
const NEAR_HAND: P = [12, -43];
const FAR_HAND: P = [17, -43];
/** Typing: his elbow tucked at his side, his forearm level out to the keys. */
const TYPE: ArmAt = { elbow: [1, -46], wrist: NEAR_HAND, cup: 'none' };

const arm = (wrist: P, cup: ArmAt['cup']) =>
  armTo(SHOULDER, wrist, cup, UPPER, FORE);

/**
 * Where his near arm goes for each beat, sitting at `place`. Every beat is
 * a wrist; the elbow is worked out from it. The cup's beats start from
 * where the cup stands: his hand closes over its lid, then holds it just
 * off the seat; from there on (at his chest, at his chin, tipped to his
 * lips) every place shares the same arm.
 */
function armsAt(place: Place): Readonly<Partial<Record<ArmKey, ArmAt>>> {
  const [cx, cy] = PLACES[place].cup;
  return {
    type: TYPE,
    rest: arm([9, -40], 'none'),
    reach: arm([cx - 3, cy - 10], 'none'),
    lift: arm([cx - 3, cy - 4], 'up'),
    hold: arm([8, -46], 'up'),
    raise: arm([11, -58], 'up'),
    sip: arm([16, -63], 'tip'),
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

/** His bag: on his back, held up as he slips it off, or set down at `place`. */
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
  drawGrid(c, BAG, x + at[0] * f, y + at[1], f);
}

/** His backpack's strap, over his near shoulder and down his chest. */
function drawStrap(c: Ctx, x: number, y: number, f: Facing) {
  tubes(
    c,
    x,
    y,
    f,
    [
      [-6, -70, 2, -72, 2],
      [2, -72, 8, -65, 2],
      [8, -65, 10, -54, 2],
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
    if (at.cup === 'none')
      drawGrid(c, HAND, x + at.wrist[0] * f, y + at.wrist[1], f);
    else drawCupIn(c, at, x, y, f);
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
