/**
 * @file quant.data.ts
 * @description The quant desk: research gates, risk lab defaults, the
 * scorecard and the signals from the VANTA research ledger. The ledger and
 * scorecard numbers are real results from the algos-dashboard repo, checked
 * on Dec 17 2026 against:
 *   docs/research/ledger.md and docs/project/history.md (signal t-stats),
 *   docs/research/reports/eq-sleeve-strategy-equity-sleeve-027.md and
 *   docs/research/prereg/README.md (eq-sleeve: OOS Sharpe 0.27, PBO 0.39,
 *   DSR 0.9586, max drawdown 21.8%),
 *   docs/project/status.md (twelve strategy plugins, none promoted to live).
 * Update these by hand when the repo's results change.
 */
import type {
  LedgerSignal,
  ResearchGate,
  RiskLabDefaults,
  Scorecard,
} from './quant.types';

export const QUANT_SECTION = {
  eyebrow: '03 · The quant desk · 41,000 ft',
  title: 'Where the',
  titleAccent: 'air gets thin.',
  lede: "This is the part of me the résumé doesn't show: how a strategy has to earn its way to real money, how I size risk, and one honest result from my own research ledger. The risk lab runs live in your browser. The scorecard is a real test.",
  pipeline: {
    label: 'Research process · from VANTA, my NSE algo platform',
    title: 'How a strategy earns its way to live money',
    sub: 'Every idea walks the same eight gates. Twelve strategies are in the library today and none has been promoted to live yet. The gate is strict on purpose.',
  },
  risk: {
    label: 'Risk lab · Monte Carlo + Kelly',
    title: 'Same edge, a hundred different years',
    sub: 'Set an edge and a risk per trade. Sixty simulated runs of 100 trades show how wide the luck band is, and Kelly says how much a perfect bettor would stake.',
  },
};

export const RESEARCH_GATES: ResearchGate[] = [
  {
    title: 'Hypothesis',
    detail:
      'Write the edge down as a testable claim, with the reason it should exist and who is on the other side of the trade.',
  },
  {
    title: 'Data',
    detail:
      'Pull bars into a local Parquet store and check gaps, splits, holidays and expiries before a single test runs.',
  },
  {
    title: 'Backtest',
    detail:
      'The backtest runs the same code as live, with brokerage, taxes, slippage and lot sizes included from day one.',
  },
  {
    title: 'Walk-forward',
    detail:
      'Fit on a rolling window, then test on the next unseen slice. Only the out-of-sample slices count toward the verdict.',
  },
  {
    title: 'Holdout',
    detail:
      'A final untouched period, plus a penalty for every parameter combination that was tried along the way.',
  },
  {
    title: 'Stress',
    detail:
      'Reshuffle and resample the trades thousands of times to see the drawdowns the backtest got lucky enough to dodge.',
  },
  {
    title: 'Paper',
    detail:
      'Live data, simulated fills. Paper results are compared with the backtest before either one is trusted.',
  },
  {
    title: 'Live',
    detail:
      'Small size first, a hard daily loss limit, and a kill switch that is one click away.',
  },
];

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
