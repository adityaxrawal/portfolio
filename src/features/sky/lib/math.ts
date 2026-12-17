/**
 * @file math.ts
 * @description Small, pure helpers used by the sky page: a seeded random
 * number generator, number formatting and the risk lab simulation.
 * Kept free of DOM code so it can be unit tested.
 */

/** Seeded pseudo-random generator (mulberry32 style). Returns 0 ≤ x < 1. */
export function rng(seed: number): () => number {
  let s = Math.imul(seed, 2654435761) ^ 0x9e3779b9;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Formats a number with thousands separators, e.g. `5,000`. */
export function fmt(n: number, digits = 0): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Expected value of one trade in R: p·b − (1 − p). */
export function expectancy(winRate: number, rewardRisk: number): number {
  return winRate * rewardRisk - (1 - winRate);
}

/** Kelly fraction for a bet that wins `rewardRisk` with probability `winRate`. */
export function kelly(winRate: number, rewardRisk: number): number {
  return winRate - (1 - winRate) / rewardRisk;
}

export interface RiskLabInput {
  /** 0 to 1. */
  winRate: number;
  /** Reward-to-risk, e.g. 1.6. */
  rewardRisk: number;
  /** Fraction of equity risked per trade, 0 to 1. */
  riskPerTrade: number;
  /** Trades per run. */
  trades?: number;
  /** Number of runs. */
  runs?: number;
  seed?: number;
}

export interface RiskLabResult {
  /** Equity paths, each starting at 1. */
  paths: number[][];
  finals: number[];
  medianIndex: number;
  median: number;
  p5: number;
  p95: number;
  /** Share of runs that saw a drawdown of 20% or more, 0 to 1. */
  drawdown20Share: number;
  expectancy: number;
  kelly: number;
}

/** Monte Carlo of compounding fixed-fraction bets. */
export function simulateRiskLab({
  winRate,
  rewardRisk,
  riskPerTrade,
  trades = 100,
  runs = 60,
  seed = 1,
}: RiskLabInput): RiskLabResult {
  const r = rng(seed * 7919 + 13);
  const paths: number[][] = [];
  const finals: number[] = [];
  let dd20 = 0;
  for (let j = 0; j < runs; j++) {
    let e = 1;
    let peak = 1;
    let maxDd = 0;
    const path = [1];
    for (let i = 0; i < trades; i++) {
      e *= 1 + (r() < winRate ? riskPerTrade * rewardRisk : -riskPerTrade);
      if (e < 1e-6) e = 1e-6;
      peak = Math.max(peak, e);
      maxDd = Math.max(maxDd, 1 - e / peak);
      path.push(e);
    }
    paths.push(path);
    finals.push(e);
    if (maxDd >= 0.2) dd20++;
  }
  const sorted = [...finals].sort((a, b) => a - b);
  const median = sorted[runs >> 1];
  return {
    paths,
    finals,
    median,
    medianIndex: finals.indexOf(median),
    p5: sorted[Math.floor(runs * 0.05)],
    p95: sorted[Math.floor(runs * 0.95)],
    drawdown20Share: dd20 / runs,
    expectancy: expectancy(winRate, rewardRisk),
    kelly: kelly(winRate, rewardRisk),
  };
}

/** Longest run of consecutive non-zero days. */
export function longestStreak(days: number[]): number {
  let best = 0;
  let run = 0;
  for (const d of days) {
    run = d ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}
