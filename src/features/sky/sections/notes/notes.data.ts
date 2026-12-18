/**
 * @file notes.data.ts
 * @description Field notes: two case studies and three research notes,
 * written from the algos-dashboard and trade-simulator repos. Each note opens
 * in a dialog. Add a note by adding an entry here; the grid picks it up.
 */
import type { Note } from './notes.types';

export const NOTES_SECTION = {
  eyebrow: '05 · Field notes',
  title: 'What worked,',
  titleAccent: "what didn't.",
  lede: 'Two case studies and three short research notes, written from my own repos. Most of what I test fails, and the notes say why.',
};

export const NOTES: Note[] = [
  {
    id: 'case-vanta',
    type: 'case',
    label: 'CASE STUDY',
    title: 'VANTA: a gate that says no',
    summary:
      'An NSE algo platform where backtest, paper and live trading share one code path, and nothing goes live until it passes.',
    cardFacts: [
      { value: '12', label: 'strategies' },
      { value: '0', label: 'promoted' },
      { value: '4,161', label: 'backend tests' },
    ],
    dialog: {
      label: 'CASE STUDY · github.com/adityaxrawal/algos-dashboard',
      title: 'VANTA: an algo platform built to say no',
      facts: [
        { value: '12', label: 'strategy plugins' },
        { value: '0', label: 'promoted to live' },
        { value: '4,161', label: 'backend tests' },
        { value: '≥ 20', label: 'paper sessions to promote' },
      ],
      blocks: [
        { kind: 'h', text: 'The problem' },
        {
          kind: 'p',
          text: 'Retail algo tools make it easy to go live with an idea that only looked good in one backtest. I wanted a platform where the default answer is no, and an idea has to prove itself before it touches real orders.',
        },
        { kind: 'h', text: 'My approach' },
        {
          kind: 'list',
          items: [
            {
              lead: 'One code path.',
              text: 'Backtest, paper and live run the same strategy code, so a result in one stage means something in the next.',
            },
            {
              lead: 'Rules before results.',
              text: 'Each test is planned in writing before it runs: the grid, the folds and the pass marks.',
            },
            {
              lead: 'Gates against luck.',
              text: 'Walk-forward folds, the probability of backtest overfitting (PBO), a Deflated Sharpe that counts every trial, double costs and sub-period checks.',
            },
            {
              lead: 'An append-only ledger.',
              text: 'Every verdict is a new row. A mistake is fixed with a correction row, never an edit.',
            },
            {
              lead: 'Guard rails for live.',
              text: 'Three drawdown breakers, a kill switch, typed confirmations, and at least 20 paper sessions before promotion.',
            },
          ],
        },
        { kind: 'h', text: 'Results' },
        {
          kind: 'p',
          text: 'Three slow equity signals passed their individual tests: 12-1 momentum (t 4.35), low volatility (t 3.30) and 52-week high (t 3.60). Combined into a sleeve, they still failed the walk-forward gate. No strategy has been promoted to live yet, and so far everything has been tested against simulated broker and exchange connections only.',
        },
        { kind: 'h', text: 'What failed' },
        {
          kind: 'list',
          items: [
            {
              text: 'The equity sleeve: out-of-sample Sharpe 0.27, overfitting odds 0.39, drawdown 21.8%. See note 01.',
            },
            {
              text: 'An intraday momentum signal that passed only because of a cost bug in my evaluator. See note 02.',
            },
            {
              text: 'VWAP reversion on NIFTY 50 five-minute bars, 2021–2025: every parameter set lost almost everything after costs.',
            },
            {
              text: 'A NIFTY futures trend strategy that failed most of its gate checks.',
            },
          ],
        },
        { kind: 'h', text: "What's next" },
        {
          kind: 'p',
          text: 'Paper-trading sessions for the candidates that are left, and more slow signals for the ledger.',
        },
      ],
      source:
        'Source: the research ledger and status docs in the algos-dashboard repo, read Dec 17, 2026.',
    },
  },
  {
    id: 'case-simulator',
    type: 'case',
    label: 'CASE STUDY',
    title: 'Trade Simulator: the luck band',
    summary:
      'Turns a win rate and reward-to-risk into hundreds of possible years, so the spread of outcomes is visible before the money is.',
    cardFacts: [
      { value: '3', label: 'charge models' },
      { value: 'Kelly', label: 'sizing' },
      { value: 'Vitest', label: 'tested' },
    ],
    dialog: {
      label: 'CASE STUDY · github.com/adityaxrawal/trade-simulator',
      title: 'Trade Simulator: seeing the luck band',
      facts: [
        { value: '3', label: 'charge models' },
        { value: 'Monte Carlo', label: 'final bankroll' },
        { value: 'Kelly', label: 'position sizing' },
        { value: 'Vitest', label: 'unit tests' },
      ],
      blocks: [
        { kind: 'h', text: 'The problem' },
        {
          kind: 'p',
          text: 'Traders talk in win rate and reward-to-risk, but two traders with the same numbers can end the year in very different places. Charges quietly move the line too.',
        },
        { kind: 'h', text: 'My approach' },
        {
          kind: 'list',
          items: [
            {
              text: 'A React app that turns win rate, reward-to-risk, leverage and charges into simulated profit and loss.',
            },
            {
              text: 'A Monte Carlo of the final bankroll, so the whole spread of outcomes shows, not just the average.',
            },
            {
              text: 'Charge models for crypto, options and stocks, and Kelly sizing to show how much an edge can carry.',
            },
            { text: 'Unit tests with Vitest for the maths.' },
          ],
        },
        { kind: 'h', text: 'What it showed me' },
        {
          kind: 'p',
          text: 'A small edge with sensible risk has a wide range of outcomes over a hundred trades, and a large risk per trade turns a winning system into a likely blow-up. The risk lab on this page is a smaller version of the same idea.',
        },
        { kind: 'h', text: 'Its limits' },
        {
          kind: 'p',
          text: 'It treats every trade as independent with a fixed win rate. Real trades cluster, edges fade and charges vary, so it shows the luck band but not regime changes.',
        },
        { kind: 'h', text: "What's next" },
        {
          kind: 'p',
          text: 'Resampling from a real trade journal instead of a fixed win rate.',
        },
      ],
      source: 'Source: the trade-simulator repo README, read Dec 17, 2026.',
    },
  },
  {
    id: 'note-walk-forward',
    type: 'note',
    label: 'NOTE 01 · WALK-FORWARD',
    title: 'Four checks passed, and it still failed',
    summary:
      "Robustness isn't edge. Out-of-sample Sharpe came in at 0.27 against the 0.8 I'd set in advance.",
    dialog: {
      label: 'NOTE 01 · WALK-FORWARD TESTING',
      title: 'Four checks passed, and it still failed',
      blocks: [
        {
          kind: 'p',
          text: 'I combined three slow signals into a long-only sleeve of 8 to 12 NIFTY 500 stocks: 12-1 momentum, low volatility and closeness to the 52-week high. Each signal had passed on its own over 2011–2025.',
        },
        {
          kind: 'p',
          text: "I wrote the plan first: a 27-point parameter grid, five walk-forward folds, and the pass marks. In-sample, the grid's Sharpe ratios ranged from 0.31 to 0.67. Out of sample:",
        },
        {
          kind: 'table',
          head: ['Check', 'Result', 'Needed', ''],
          rows: [
            {
              cells: ['Net Sharpe, out of sample', '0.27', '≥ 0.80'],
              passed: false,
            },
            {
              cells: ['Probability of overfitting (PBO)', '0.39', '≤ 0.20'],
              passed: false,
            },
            {
              cells: ['Max drawdown, out of sample', '21.8%', '≤ 10%'],
              passed: false,
            },
            {
              cells: ['Deflated Sharpe, 32 trials', '0.96', 'pass'],
              passed: true,
            },
            { cells: ['Double costs', 'held up'], passed: true, span: true },
            {
              cells: ['Parameter plateau', 'no sharp peak'],
              passed: true,
              span: true,
            },
            { cells: ['Sub-periods', '3 of 3'], passed: true, span: true },
          ],
        },
        { kind: 'h', text: 'What I took from it' },
        {
          kind: 'p',
          text: "Robustness checks only tell you a result isn't fragile. They don't tell you it's good enough to trade. I closed the sleeve as the plan said and never touched the hold-out period, so it stays clean for the next idea.",
        },
      ],
    },
  },
  {
    id: 'note-tester',
    type: 'note',
    label: 'NOTE 02 · TESTING THE TESTER',
    title: 'The t-stat of 6.4 that was a bug',
    summary:
      'My evaluator charged costs on the wrong turnover. Fixed, the signal lost money every day.',
    dialog: {
      label: 'NOTE 02 · TESTING THE TESTER',
      title: 'The t-stat of 6.4 that was a bug',
      blocks: [
        {
          kind: 'p',
          text: "A 20-bar intraday momentum signal came back with a t-statistic of 6.4 and passed. That's far too good for a simple signal, so I went looking for the mistake.",
        },
        {
          kind: 'p',
          text: "It was in my evaluator. Costs were charged on how much the signal's quantile buckets changed, not on the full round trip a real trade pays. With costs charged properly, the signal lost about 0.28% a day.",
        },
        { kind: 'h', text: 'How the ledger handled it' },
        {
          kind: 'p',
          text: 'The ledger is append-only, so the false pass is still there, followed by a correction row that voids it. Anyone reading it can see both the mistake and the fix.',
        },
        { kind: 'h', text: 'What I took from it' },
        {
          kind: 'p',
          text: 'When a result looks too good, test the tester before celebrating. A cost model is part of the strategy, not an afterthought.',
        },
      ],
    },
  },
  {
    id: 'note-costs',
    type: 'note',
    label: 'NOTE 03 · COSTS',
    title: 'Fast signals die at the broker',
    summary:
      'A strong 5-day reversal signal lost money every week after costs. The slow signals survived.',
    dialog: {
      label: 'NOTE 03 · COSTS',
      title: 'Fast signals die at the broker',
      blocks: [
        {
          kind: 'costChart',
          caption:
            'Signal strength (t-stat) and the result after costs, NIFTY 500, 2011–2025.',
        },
        {
          kind: 'p',
          text: 'A 5-day reversal signal had real predictive power: an information coefficient of 0.0245 with a t-statistic of 4.16. But its edge faded in about two days, so it had to trade constantly. After costs it lost about 0.43% a week.',
        },
        {
          kind: 'p',
          text: 'VWAP reversion on NIFTY 50 five-minute bars told the same story more harshly. Over 2021–2025, every point in the parameter grid lost almost all of its capital once costs were in.',
        },
        {
          kind: 'p',
          text: 'The signals that survived were slow: 12-1 momentum, low volatility and the 52-week high, each with a t-statistic above 3 and turnover low enough to pay for itself.',
        },
        { kind: 'h', text: 'What I took from it' },
        {
          kind: 'p',
          text: 'A strong t-statistic is a question, not an answer. The first filter I now apply is how fast the edge decays compared with what a round trip costs.',
        },
      ],
    },
  },
];
