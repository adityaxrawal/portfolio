/** What his coffee arm is doing. Every body knows where each of these puts his arm. */
export type ArmKey =
  | 'hold'
  | 'mid'
  | 'carry'
  | 'lower'
  | 'lift'
  | 'raise'
  | 'sip'
  | 'toast'
  | 'reach'
  | 'type'
  /** reaching back to slip his backpack off onto the bench */
  | 'bag_grab'
  | 'bag_lift'
  | 'bag_set'
  /** his near hand resting on his lap, the cup set down */
  | 'rest';

/** One held drawing of a sip: the arm's place, for how long, and whether his eyes close. */
export type Beat = {
  readonly arm: ArmKey;
  readonly ms: number;
  readonly shut?: boolean;
};

/** A sip on the move, standing or walking: up to his lips, a slow taste, back down. */
export const SIP: readonly Beat[] = [
  { arm: 'lift', ms: 190 },
  { arm: 'raise', ms: 210 },
  { arm: 'sip', ms: 960, shut: true },
  { arm: 'raise', ms: 210 },
  { arm: 'lift', ms: 190 },
];

/**
 * Sitting, on the bench or at his desk: he stops typing, reaches smoothly
 * to the cup, lifts it through carry/lower mid-beats up to his chest and
 * lips, takes a slow sip with his eyes shut, pauses with steam rising, and
 * eases it back down cleanly onto its spot (slightly slower on the way down
 * for a gentle, natural landing).
 */
export const SEAT_SIP: readonly Beat[] = [
  { arm: 'reach', ms: 220 },
  { arm: 'lift', ms: 180 },
  { arm: 'lower', ms: 150 },
  { arm: 'carry', ms: 140 },
  { arm: 'hold', ms: 190 },
  { arm: 'mid', ms: 140 },
  { arm: 'raise', ms: 150 },
  { arm: 'sip', ms: 1050, shut: true },
  { arm: 'raise', ms: 160 },
  { arm: 'mid', ms: 150 },
  { arm: 'hold', ms: 600 },
  { arm: 'carry', ms: 160 },
  { arm: 'lower', ms: 170 },
  { arm: 'lift', ms: 210 },
  { arm: 'reach', ms: 220 },
];

/** A gap in the frame clock longer than this means the loop was paused, not slow. */
export const STALL_MS = 250;

/** How long a set of beats lasts. */
export const lengthOf = (beats: readonly Beat[]) =>
  beats.reduce((t, b) => t + b.ms, 0);

/** A small seeded random source, so his habits are the same on every visit and in tests. */
export function seeded(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RoutineOptions = {
  beats: readonly Beat[];
  /** Shortest and longest wait between the end of one sip and the start of the next, in ms. */
  every: readonly [number, number];
  seed: number;
};

type Routine = {
  /**
   * The beat he is on at frame time `now`, or null between sips. While
   * `still` (reduced motion) he never sips and any sip in progress stops.
   */
  at(now: number, still?: boolean): Beat | null;
  /** Stop a sip in progress (he is waving instead); the next comes after a full wait. */
  cancel(now: number): void;
  /** Forget everything, as if new: the next call starts a fresh wait. */
  reset(): void;
};

/**
 * When he next sips, and which beat of a sip he is on. It only reads the
 * frame clock, so it holds no timers to clear when a scene unmounts. Time
 * that passes while the loop is paused (a hidden tab, the scene scrolled off
 * screen) doesn't count: a sip picks up where it left off instead of
 * finishing in one jump, and sips never stack up while he is out of sight.
 */
export function createRoutine({ beats, every, seed }: RoutineOptions): Routine {
  const rnd = seeded(seed);
  const total = lengthOf(beats);
  const wait = () => every[0] + rnd() * (every[1] - every[0]);
  let last = Number.NaN;
  let next = Number.NaN;
  let start = Number.NaN;

  const sync = (now: number) => {
    if (Number.isNaN(last)) {
      last = now;
      next = now + wait();
      return;
    }
    const dt = now - last;
    last = now;
    // a pause (or a clock that went back): carry the schedule over it
    if (dt > STALL_MS || dt < 0) {
      const lost = dt - 16;
      next += lost;
      if (!Number.isNaN(start)) start += lost;
    }
  };

  return {
    at(now, still = false) {
      sync(now);
      if (still) {
        if (!Number.isNaN(start)) {
          start = Number.NaN;
          next = now + wait();
        }
        return null;
      }
      if (Number.isNaN(start) && now >= next) start = now;
      if (Number.isNaN(start)) return null;
      let t = now - start;
      if (t >= total) {
        start = Number.NaN;
        next = now + wait();
        return null;
      }
      for (const b of beats) {
        if (t < b.ms) return b;
        t -= b.ms;
      }
      return null;
    },
    cancel(now) {
      sync(now);
      if (Number.isNaN(start)) return;
      start = Number.NaN;
      next = now + wait();
    },
    reset() {
      last = Number.NaN;
      next = Number.NaN;
      start = Number.NaN;
    },
  };
}

/**
 * A clock that runs only while frames are drawn: it adds up frame time but
 * counts a pause (a hidden tab, the scene off screen) as a single frame, so
 * whatever it times picks up where it left off.
 */
export function createPlayhead() {
  let last = Number.NaN;
  let t = 0;
  return (now: number) => {
    if (!Number.isNaN(last)) {
      const dt = now - last;
      t += dt > STALL_MS || dt < 0 ? 16 : dt;
    }
    last = now;
    return t;
  };
}

/** Total length of the walk-to-sit transition, in ms. */
export const SIT_DOWN_MS = 720;
/** Number of discrete pixel-art keyframes for the sit-down transition. */
export const SIT_DOWN_FRAMES = 8;

/**
 * Which keyframe (0..SIT_DOWN_FRAMES-1) of sitting down he is on `t` ms
 * after reaching the bench, or null once his hips are settled on the seat.
 */
export function sitDownAt(t: number): number | null {
  if (t < 0 || t >= SIT_DOWN_MS) return null;
  return Math.min(
    SIT_DOWN_FRAMES - 1,
    Math.floor((t / SIT_DOWN_MS) * SIT_DOWN_FRAMES),
  );
}

/** One step of settling in on the bench: what his arm, bag and laptop are doing, and for how long. */
type Settle = {
  readonly ms: number;
  readonly arm: ArmKey;
  readonly bag: 'on' | 'lift' | 'off';
  /** The laptop: not out yet, or out on his lap and still shut. */
  readonly lid: 'away' | 'shut';
};

/**
 * Once he is seated on the bench: a moment with his coffee at his chest,
 * then he sets it down cleanly on the bench beside his hip, reaches back to
 * slip his backpack off onto the seat beside the cup, pulls his laptop out,
 * and opens it to work.
 */
const SETTLE: readonly Settle[] = [
  { ms: 600, arm: 'hold', bag: 'on', lid: 'away' },
  { ms: 170, arm: 'carry', bag: 'on', lid: 'away' },
  { ms: 180, arm: 'lower', bag: 'on', lid: 'away' },
  { ms: 220, arm: 'lift', bag: 'on', lid: 'away' },
  { ms: 210, arm: 'reach', bag: 'on', lid: 'away' },
  { ms: 220, arm: 'bag_grab', bag: 'on', lid: 'away' },
  { ms: 260, arm: 'bag_lift', bag: 'lift', lid: 'away' },
  { ms: 260, arm: 'bag_set', bag: 'off', lid: 'away' },
  { ms: 260, arm: 'rest', bag: 'off', lid: 'away' },
  { ms: 420, arm: 'type', bag: 'off', lid: 'shut' },
];

/** The step of settling in `t` ms after he sat down, or null once he has settled and opened the laptop. */
export function settleAt(t: number): Settle | null {
  let left = t;
  for (const s of SETTLE) {
    if (left < s.ms) return s;
    left -= s.ms;
  }
  return null;
}

/** A cheap hash of a whole number to 0-1, for picking pauses in his typing. */
const hash = (n: number) => {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** How long each spell of typing or pausing lasts, and each key press within it. */
const SPELL_MS = 700;
const KEY_MS = 120;

/**
 * Which drawing of his typing hands `now` falls on: 0 and 1 are fingers on
 * alternate keys, 2 is his fingers lifted. He types in bursts, stopping now
 * and then to think, the same way on every visit.
 */
export const keysAt = (now: number): 0 | 1 | 2 => {
  if (hash(Math.floor(now / SPELL_MS)) < 0.3) return 2;
  return Math.floor(now / KEY_MS) % 2 ? 1 : 0;
};

/** Whether he is mid-blink: for a moment every four seconds. */
export const blinkAt = (now: number) => now % 4000 < 130;

/** Which drawing of the steam off his cup `now` falls on. */
export const steamAt = (now: number): 0 | 1 | 2 =>
  (Math.floor(now / 260) % 3) as 0 | 1 | 2;
