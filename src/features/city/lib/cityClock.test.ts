import { afterEach, describe, expect, test, vi } from 'vitest';

import { LAPSE_PER_MS, cityClock } from './cityClock';

afterEach(() => cityClock.now());

describe('the shared city clock', () => {
  test('a scrub holds the same minute for every scene', () => {
    cityClock.scrub(6 * 60 + 30);
    expect(cityClock.at(1000)).toBe(390);
    expect(cityClock.at(99999)).toBe(390);
    expect(cityClock.live).toBe(false);
  });

  test('a played day moves with the clock, not with frames', () => {
    cityClock.scrub(0);
    cityClock.toggleLapse(true, 1000);
    // the header and the footer ask at the same moment and get the same hour
    expect(cityClock.at(2000)).toBeCloseTo(1000 * LAPSE_PER_MS);
    expect(cityClock.at(1000 + 10000)).toBeCloseTo(0);
    cityClock.toggleLapse(false, 1500);
    expect(cityClock.lapse).toBe(false);
    expect(cityClock.at(5000)).toBeCloseTo(500 * LAPSE_PER_MS);
  });

  test('now goes back to the real time', () => {
    cityClock.scrub(10);
    cityClock.now();
    expect(cityClock.live).toBe(true);
  });

  test('listeners hear changes', () => {
    let n = 0;
    const off = cityClock.subscribe(() => n++);
    cityClock.scrub(100);
    off();
    cityClock.scrub(200);
    expect(n).toBe(1);
  });
});

describe('the clock at the edges of the day', () => {
  test('a played day wraps past midnight', () => {
    cityClock.scrub(23 * 60 + 50);
    cityClock.toggleLapse(true, 0);
    // twenty minutes of the city's day later, it is ten past midnight
    expect(cityClock.at(20 / LAPSE_PER_MS)).toBeCloseTo(10);
  });

  test('a frame stamped just before the play started still gives a time of day', () => {
    cityClock.scrub(5);
    cityClock.toggleLapse(true, 1000);
    const m = cityClock.at(900);
    expect(m).toBeGreaterThanOrEqual(0);
    expect(m).toBeLessThan(1440);
  });

  test('a scrub out of range is brought back into the day', () => {
    cityClock.scrub(-30);
    expect(cityClock.at()).toBe(1410);
    cityClock.scrub(1440 + 15);
    expect(cityClock.at()).toBe(15);
  });

  test('dragging the slider while a day plays stops the play', () => {
    cityClock.toggleLapse(true, 0);
    cityClock.scrub(600);
    expect(cityClock.lapse).toBe(false);
    expect(cityClock.at(99999)).toBe(600);
  });

  test('it shows Bengaluru time wherever the visitor is', () => {
    vi.useFakeTimers();
    // 18:30 UTC is midnight in Bengaluru, whatever the visitor's own zone
    vi.setSystemTime(new Date('2026-12-29T18:30:00Z'));
    cityClock.now();
    expect(cityClock.at()).toBeCloseTo(0);
    vi.setSystemTime(new Date('2026-12-30T06:30:00Z'));
    expect(cityClock.at()).toBeCloseTo(12 * 60);
    vi.useRealTimers();
  });
});
