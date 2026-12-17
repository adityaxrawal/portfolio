import { describe, expect, it } from 'vitest';

import { COMMIT_HISTORY } from '../data/github';

import {
  expectancy,
  fmt,
  kelly,
  longestStreak,
  rng,
  simulateRiskLab,
} from './math';

describe('sky math helpers', () => {
  it('rng is deterministic for a seed', () => {
    const a = rng(9);
    const b = rng(9);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
  });

  it('kelly and expectancy match the closed forms', () => {
    expect(kelly(0.55, 1.5)).toBeCloseTo(0.25, 5);
    expect(expectancy(0.52, 1.6)).toBeCloseTo(0.352, 5);
    expect(kelly(0.3, 1)).toBeLessThan(0);
  });

  it('simulateRiskLab returns consistent shapes', () => {
    const res = simulateRiskLab({
      winRate: 0.52,
      rewardRisk: 1.6,
      riskPerTrade: 0.01,
    });
    expect(res.paths).toHaveLength(60);
    expect(res.paths[0]).toHaveLength(101);
    expect(res.finals[res.medianIndex]).toBe(res.median);
    expect(res.p5).toBeLessThanOrEqual(res.median);
    expect(res.p95).toBeGreaterThanOrEqual(res.median);
  });

  it('formats numbers with separators', () => {
    expect(fmt(1921)).toBe('1,921');
  });

  it('commit snapshot matches the numbers quoted on the page', () => {
    const days = COMMIT_HISTORY.days;
    expect(days).toHaveLength(365);
    expect(days.reduce((s, n) => s + n, 0)).toBe(1921);
    expect(days.filter(Boolean)).toHaveLength(85);
    expect(longestStreak(days)).toBe(26);
  });
});
