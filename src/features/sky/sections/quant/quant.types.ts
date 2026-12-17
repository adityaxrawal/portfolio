/**
 * @file quant.types.ts
 * @description Content types for the quant desk.
 */

/** One step a strategy must pass before it reaches live money. */
export interface ResearchGate {
  title: string;
  detail: string;
}

/** One row of the research scorecard. */
export interface ScoreRow {
  label: string;
  /** Shown as written, e.g. `0.27`, `21.8%` or `pass`. */
  value: string;
  /** Bar length in percent. */
  bar: number;
  /** Small note under the value, e.g. `needs ≥ 0.80`. */
  need?: string;
  passed: boolean;
}

export interface Scorecard {
  label: string;
  title: string;
  sub: string;
  rows: ScoreRow[];
  verdict: string;
  verdictNote: string;
  /** Id of the note in `notes.data.ts` that explains the result. */
  noteId: string;
}

/** A signal from the research ledger, used by two charts. */
export interface LedgerSignal {
  name: string;
  tStat: number;
  survivedCosts: boolean;
  /** What happened after costs, e.g. `−0.43% / week`. */
  afterCosts: string;
}

export interface RiskLabDefaults {
  winRate: number;
  rewardRisk: number;
  riskPerTrade: number;
}
