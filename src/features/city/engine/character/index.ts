import type { Ctx } from '../pixel';

import type { Facing } from './grid';
import {
  SEAT_SIP,
  SIP,
  SIT_DOWN_MS,
  blinkAt,
  createPlayhead,
  createRoutine,
  keysAt,
  settleAt,
  sitDownAt,
  steamAt,
  type Beat,
} from './motion';
import { drawFrame, type Eyes, type Frame } from './rig';

export { drawFrame, frameKey, type Frame } from './rig';

/** He is drawn with pixels this many times finer than the scene around him. */
export const FINE = 2;

/** How high the seat is under him when he sits, in his own pixels: the bench and his desk chair are both built to it. */
export const SEAT = 28;

/** What the work walk tells him each frame. */
export type Outing = {
  pose: 'walk' | 'idle' | 'wave' | 'sit';
  /** Walk phase, 0-1 per two steps. */
  phase: number;
  now: number;
  /** Reduced motion: no stepping, no sips. */
  still: boolean;
};

/** His eyes close to savour a sip, and for a blink now and then unless nothing may move. */
const eyesFor = (
  beat: Beat | null,
  now: number,
  still: boolean,
  rest: Eyes,
): Eyes => (beat?.shut || (!still && blinkAt(now)) ? 'shut' : rest);

/** Settled at the laptop, on the bench or at his desk, before the frame's own details. */
const settled = (
  body: 'bench' | 'desk',
): Omit<Frame, 'arm' | 'keys' | 'eyes' | 'steam'> => ({
  body,
  step: -1,
  bag: 'off',
  lid: 'open',
});

/**
 * Working at the laptop at frame time `now`, with `beat` the beat of a sip
 * or null: the same on the bench and at his desk. He types in bursts with
 * his eyes on the screen; during a sip his eyes come up off it, and steam
 * curls off the cup while it stands and while he holds it at his chest.
 */
function working(
  body: 'bench' | 'desk',
  beat: Beat | null,
  now: number,
  still: boolean,
): Frame {
  const steaming = !still && (!beat || beat.arm === 'hold');
  return {
    ...settled(body),
    arm: beat?.arm ?? 'type',
    keys: still || beat ? 2 : keysAt(now),
    eyes: eyesFor(beat, now, still, beat ? 'open' : 'down'),
    steam: steaming ? steamAt(now) : -1,
  };
}

/**
 * Aditya on the work walk: he walks with his coffee, stops, raises it to each
 * office he passes, and sits on the bench at the end, where he sets his cup
 * and his bag down beside him and gets his laptop out. Every so often he
 * takes a sip, whether he's walking, standing or working on the bench, and
 * a sip carries on across a change of pose because every pose shares the
 * same beats. A sip he is in the middle of when he sits finishes before he
 * settles in; scrolling him off the bench has him up and walking again.
 */
export function createWalker(seed = 7) {
  const sips = createRoutine({ beats: SIP, every: [8000, 14000], seed });
  const lapSips = createRoutine({
    beats: SEAT_SIP,
    every: [10000, 16000],
    seed: seed + 1,
  });
  const clock = createPlayhead();
  let satAt = Number.NaN;

  const onBench = (o: Outing, t: number): Frame => {
    if (o.still) {
      // reduced motion: straight to the settled scene, nothing moving
      return working('bench', null, o.now, true);
    }
    const elapsed = t - satAt;
    const sit = sitDownAt(elapsed);
    if (sit !== null)
      return {
        body: 'sit_down',
        step: -1,
        sit,
        arm: 'hold',
        keys: 2,
        eyes: eyesFor(null, o.now, false, 'open'),
        steam: steamAt(o.now),
        bag: 'on',
        lid: 'away',
      };
    const st = settleAt(elapsed - SIT_DOWN_MS);
    if (st)
      return {
        body: 'bench',
        step: -1,
        arm: st.arm,
        keys: 2,
        eyes: eyesFor(null, o.now, false, st.lid === 'away' ? 'open' : 'down'),
        steam: -1,
        bag: st.bag,
        lid: st.lid,
      };
    return working('bench', lapSips.at(o.now), o.now, false);
  };

  const frame = (o: Outing): Frame => {
    const t = clock(o.now);
    if (o.pose !== 'sit') {
      satAt = Number.NaN;
      lapSips.reset();
    }
    if (o.pose === 'wave') sips.cancel(o.now);
    // on the bench, a sip already under way finishes before he settles in
    const beat =
      o.pose === 'wave' || !Number.isNaN(satAt)
        ? null
        : sips.at(o.now, o.still);
    if (o.pose === 'sit' && !beat) {
      if (Number.isNaN(satAt)) satAt = t;
      return onBench(o, t);
    }
    // sitting down mid-sip: seated, the cup comes up from his chest, not his lap
    const sipArm =
      o.pose === 'sit' && beat?.arm === 'lift' ? 'hold' : beat?.arm;
    return {
      body: o.pose === 'sit' ? 'bench' : 'stand',
      step: o.pose === 'walk' && !o.still ? Math.floor(o.phase * 8) % 8 : -1,
      arm: o.pose === 'wave' ? 'toast' : (sipArm ?? 'hold'),
      keys: 2,
      eyes: eyesFor(beat, o.now, o.still, 'open'),
      // steam curls off the cup while he holds it low
      steam: beat || o.pose === 'wave' || o.still ? -1 : steamAt(o.now),
      bag: 'on',
      lid: 'away',
    };
  };
  return {
    frame,
    /** Draw him standing on (x, fy) — fy is the ground — facing `f`. */
    draw: (c: Ctx, x: number, fy: number, f: Facing, o: Outing) =>
      drawFrame(c, frame(o), x, fy, f),
  };
}

/**
 * Aditya at his desk in the footer, sitting just as he sits on the bench
 * once settled: his bag on the floor, his laptop open, typing in bursts with
 * his eyes on the screen, and now and then the same sip as on the bench,
 * from the cup on the desk. Reduced motion holds him still at the keys.
 */
export function createDesk(seed = 11) {
  const sips = createRoutine({ beats: SEAT_SIP, every: [15000, 25000], seed });
  return (now: number, still: boolean): Frame =>
    working('desk', sips.at(now, still), now, still);
}
