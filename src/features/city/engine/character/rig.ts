import type { Ctx } from '../pixel';

import type { Facing } from './grid';
import type { ArmKey } from './motion';
import { drawSeated } from './seat';
import { drawSitDown, drawStanding } from './stand';

export { legsFor } from './stand';

/**
 * Where he is: standing or walking (legs drawn by the walk), lowering onto
 * the bench (sit_down transition), or sitting on the bench or at his desk.
 * Sitting is one body in both places.
 */
type BodyKind = 'stand' | 'sit_down' | 'bench' | 'desk';
export type Eyes = 'open' | 'shut' | 'down';

/** Everything that decides one drawing of him. Two equal frames draw the same pixels. */
export type Frame = {
  readonly body: BodyKind;
  /** Which of the eight steps of his walk, or -1 standing still. Only standing uses it. */
  readonly step: number;
  /** Which keyframe of the sit-down transition (0..5). Only sit_down uses it. */
  readonly sit?: number;
  readonly arm: ArmKey;
  /** His typing hands: 0 and 1 on alternate keys, 2 lifted. */
  readonly keys: 0 | 1 | 2;
  readonly eyes: Eyes;
  /** Steam curling off the cup while it rests: which of its three drawings, or -1 for none. */
  readonly steam: -1 | 0 | 1 | 2;
  /** His backpack: on his back, being lifted off, or set down. */
  readonly bag: 'on' | 'lift' | 'off';
  /** His laptop: not out yet, out on his lap (or the desk) and shut, or open. */
  readonly lid: 'away' | 'shut' | 'open';
};

/** A short string naming a frame, for caching its drawing. */
export const frameKey = (fr: Frame) =>
  `${fr.body}.${fr.step}.${fr.sit ?? -1}.${fr.arm}.${fr.keys}.${fr.eyes}.${fr.steam}.${fr.bag}.${fr.lid}`;

/**
 * Draw him as frame `fr` standing, lowering onto the bench, or sitting on
 * ground line `fy` (his soles rest on the row above it) at `x` under his
 * hip, facing `f`.
 */
export function drawFrame(c: Ctx, fr: Frame, x: number, fy: number, f: Facing) {
  // his soles rest on the row just above the ground line
  const y = fy - 1;
  if (fr.body === 'stand') drawStanding(c, fr, x, y, f);
  else if (fr.body === 'sit_down') drawSitDown(c, fr, x, y, f);
  else drawSeated(c, fr, fr.body, x, y, f);
}
