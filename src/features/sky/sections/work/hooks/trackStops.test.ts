import { describe, expect, it } from 'vitest';

import { offsetAt, progressOfStop } from './trackStops';

describe('offsetAt', () => {
  const stops = [0, 1000, 2000];
  it('rests on each stop', () => {
    expect(offsetAt(stops, 0)).toBe(0);
    expect(offsetAt(stops, 0.5)).toBe(1000);
    expect(offsetAt(stops, 1)).toBe(2000);
  });
  it('holds still near a stop and moves between them', () => {
    expect(offsetAt(stops, 0.05)).toBe(0);
    expect(offsetAt(stops, 0.25)).toBeCloseTo(500);
  });
  it('maps stops back to progress', () => {
    expect(progressOfStop(stops, 1)).toBe(0.5);
  });
});
