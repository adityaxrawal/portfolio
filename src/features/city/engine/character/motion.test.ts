import { describe, expect, test } from 'vitest';

import {
  SIP,
  STALL_MS,
  blinkAt,
  createRoutine,
  keysAt,
  lengthOf,
  seeded,
} from './motion';

const routine = () =>
  createRoutine({ beats: SIP, every: [1000, 1000], seed: 1 });
const SIP_MS = lengthOf(SIP);

/** Run the routine on a 16 ms frame clock from `from` to `to`, returning the frames a sip showed. */
function run(r: ReturnType<typeof routine>, from: number, to: number) {
  const out: (string | null)[] = [];
  for (let t = from; t <= to; t += 16) out.push(r.at(t)?.arm ?? null);
  return out;
}

describe('the sip routine', () => {
  test('waits, plays every beat of a sip in order, then waits again', () => {
    const r = routine();
    const arms = run(r, 0, 1000 + SIP_MS + 900);
    const firstSip = arms.indexOf('lift');
    expect(firstSip * 16).toBeGreaterThanOrEqual(1000);
    const order = arms.filter((a, i) => a && a !== arms[i - 1]);
    expect(order).toEqual(SIP.map((b) => b.arm));
    // after the sip, a full wait
    expect(arms.slice(-40).every((a) => a === null)).toBe(true);
  });

  test('time the loop spends paused does not count: a sip resumes where it was', () => {
    const r = routine();
    run(r, 0, 1000);
    let t = 1000;
    while (r.at(t)?.arm !== 'sip') t += 16;
    // the tab is hidden for a minute in the middle of the sip
    expect(r.at(t + 60000)?.arm).toBe('sip');
  });

  test('a long pause between sips does not start a sip that was owed', () => {
    const r = routine();
    r.at(0);
    r.at(16);
    // a hidden tab for ten seconds, far past when the sip was due
    expect(r.at(10016)).toBeNull();
    // it starts once the rest of the wait has passed on screen
    expect(run(r, 10032, 10032 + 1100)).toContain('lift');
  });

  test('a frame clock that runs backwards is treated as a pause', () => {
    const r = routine();
    r.at(5000);
    expect(() => r.at(100)).not.toThrow();
    expect(r.at(116)).toBeNull();
  });

  test('a stall is anything longer than a few frames', () => {
    expect(STALL_MS).toBeGreaterThan(100);
  });

  test('held still, no sip starts and one in progress stops', () => {
    const r = routine();
    run(r, 0, 1000);
    let t = 1000;
    while (!r.at(t)) t += 16;
    expect(r.at(t + 16, true)).toBeNull();
    for (let u = t; u < t + 20000; u += 16) expect(r.at(u, true)).toBeNull();
  });

  test('cancelling a sip puts off the next by a full wait', () => {
    const r = routine();
    run(r, 0, 1000);
    let t = 1000;
    while (!r.at(t)) t += 16;
    r.cancel(t + 16);
    expect(run(r, t + 32, t + 900).every((a) => a === null)).toBe(true);
  });

  test('the same seed gives the same habits', () => {
    const a = seeded(42);
    const b = seeded(42);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
  });
});

describe('typing and blinking', () => {
  test('he types in bursts with pauses, the same on every visit', () => {
    const seen = new Set<number>();
    for (let t = 0; t < 20000; t += 40) seen.add(keysAt(t));
    expect([...seen].sort()).toEqual([0, 1, 2]);
    expect(keysAt(12345)).toBe(keysAt(12345));
  });

  test('he blinks for a moment every four seconds', () => {
    expect(blinkAt(4000 * 3 + 50)).toBe(true);
    expect(blinkAt(4000 * 3 + 500)).toBe(false);
  });
});
