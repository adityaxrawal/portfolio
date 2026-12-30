import { istMinutes } from './events';

/** Minutes of the day that pass per millisecond while a day is playing: a whole day in 10 s. */
export const LAPSE_PER_MS = 1440 / 10000;

type State = {
  /** Following the real time in Bengaluru. */
  follow: boolean;
  /** Playing a whole day. */
  lapse: boolean;
  /** The minute held when neither following nor playing, or where the play started. */
  minute: number;
  /** When the play started, in `performance.now()` time. */
  t0: number;
};

const state: State = {
  follow: true,
  lapse: false,
  minute: istMinutes(),
  t0: 0,
};
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((fn) => fn());
const nowMs = () =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();

/**
 * The hour the city shows, shared by the header and the footer so both
 * always draw the same time. It follows the real time in Bengaluru until
 * someone moves the time slider or plays a whole day. Playing is worked out
 * from the clock, not counted per frame, so a scene that was off screen
 * picks up at the same hour as the one that kept drawing.
 */
export const cityClock = {
  /** The minute of the day (0–1440) at `now`, a `performance.now()` or frame time. */
  at(now = nowMs()) {
    if (state.lapse)
      return (
        (((state.minute + (now - state.t0) * LAPSE_PER_MS) % 1440) + 1440) %
        1440
      );
    return state.follow ? istMinutes() : state.minute;
  },
  get live() {
    return state.follow;
  },
  get lapse() {
    return state.lapse;
  },
  /** Hold the city at minute `m`. */
  scrub(m: number) {
    state.minute = ((m % 1440) + 1440) % 1440;
    state.follow = false;
    state.lapse = false;
    changed();
  },
  /** Go back to the real time in Bengaluru. */
  now() {
    state.follow = true;
    state.lapse = false;
    state.minute = istMinutes();
    changed();
  },
  /** Play or pause a whole day; `force` sets it either way. */
  toggleLapse(force?: boolean, now = nowMs()) {
    const next = force ?? !state.lapse;
    if (next === state.lapse && !state.follow) return;
    state.minute = this.at(now);
    state.t0 = now;
    state.follow = false;
    state.lapse = next;
    changed();
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
