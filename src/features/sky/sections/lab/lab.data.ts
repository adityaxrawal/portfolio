/**
 * @file quant.data.ts
 * @description The research lab: risk lab defaults, the scorecard and the signals from the VANTA research ledger. The ledger and
 * scorecard numbers are real results from the algos-dashboard repo, checked
 * on Dec 17 2026 against:
 *   docs/research/ledger.md and docs/project/history.md (signal t-stats),
 *   docs/research/reports/eq-sleeve-strategy-equity-sleeve-027.md and
 *   docs/research/prereg/README.md (eq-sleeve: OOS Sharpe 0.27, PBO 0.39,
 *   DSR 0.9586, max drawdown 21.8%),
 *   docs/project/status.md (twelve strategy plugins, none promoted to live).
 * Update these by hand when the repo's results change.
 */
import type { LedgerSignal, RiskLabDefaults, Scorecard } from './lab.types';

export const LAB_SECTION = {
  eyebrow: '03 · Research lab',
  title: 'Where I test',
  titleAccent: 'ideas on markets.',
  lede: 'A side project I run like engineering. The risk lab runs live in your browser, and the scorecard is one honest result from my own research ledger.',
  risk: {
    label: 'Risk lab · Monte Carlo + Kelly',
    title: 'Same edge, a hundred different years',
    sub: 'Set an edge and a risk per trade. Sixty simulated runs of 100 trades show how wide the luck band is, and Kelly says how much a perfect bettor would stake.',
  },
};

export const RISK_LAB_DEFAULTS: RiskLabDefaults = {
  winRate: 52,
  rewardRisk: 1.6,
  riskPerTrade: 1,
};

export const SCORECARD: Scorecard = {
  label: 'Real result · VANTA research ledger',
  title: "The equity sleeve that didn't make it",
  sub: 'Momentum, low-vol and 52-week-high signals on the NIFTY 500, 2011–2025. Five walk-forward folds, judged against rules written before the test ran.',
  rows: [
    {
      label: 'OOS net Sharpe',
      value: '0.27',
      bar: 34,
      need: 'needs ≥ 0.80',
      passed: false,
    },
    {
      label: 'Overfit odds (PBO)',
      value: '0.39',
      bar: 100,
      need: 'needs ≤ 0.20',
      passed: false,
    },
    {
      label: 'OOS max drawdown',
      value: '21.8%',
      bar: 100,
      need: 'needs ≤ 10%',
      passed: false,
    },
    {
      label: 'Deflated Sharpe',
      value: '0.96',
      bar: 96,
      need: '32 trials counted',
      passed: true,
    },
    { label: '2× costs', value: 'pass', bar: 100, passed: true },
    { label: 'Parameter plateau', value: 'pass', bar: 100, passed: true },
    { label: 'Sub-periods', value: '3 / 3', bar: 100, passed: true },
  ],
  verdict: 'CLOSED',
  verdictNote: 'The hold-out stays untouched, as the plan said.',
  noteId: 'note-walk-forward',
};

/** Signal t-statistics, NIFTY 500, 2011–2025. */
export const LEDGER_SIGNALS: LedgerSignal[] = [
  {
    name: 'mom 12-1',
    tStat: 4.35,
    survivedCosts: true,
    afterCosts: 'survived',
  },
  { name: 'low-vol', tStat: 3.3, survivedCosts: true, afterCosts: 'survived' },
  { name: '52w high', tStat: 3.6, survivedCosts: true, afterCosts: 'survived' },
  {
    name: 'rev 5d',
    tStat: 4.16,
    survivedCosts: false,
    afterCosts: '−0.43% / week',
  },
  {
    name: 'intra mom',
    tStat: 6.4,
    survivedCosts: false,
    afterCosts: '−0.28% / day',
  },
];
