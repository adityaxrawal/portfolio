/**
 * @file projects.data.ts
 * @description Project cards, the planned "research bench" and the filter
 * buttons. Card order here is the order on the page. Each card names its
 * GitHub repo; the link and "updated" date come from GitHub at runtime.
 * The moving parts inside cards are illustrations, not live data.
 */
import type {
  FormulaCard,
  PlannedProject,
  Project,
  ProjectFilter,
} from './projects.types';

export const PROJECT_FILTERS: ProjectFilter[] = [
  { id: 'all', label: 'All' },
  { id: 'quant', label: 'Trading & research' },
  { id: 'data', label: 'Data & infra' },
  { id: 'fin', label: 'Finance apps' },
];

export const PROJECTS: Project[] = [
  {
    id: 'vanta',
    title: 'VANTA · NSE algo platform',
    status: 'active',
    category: 'quant',
    size: 'feature',
    description:
      'Take a strategy from idea to market in three steps: backtest it, paper trade it, then deploy it live through the Dhan broker API, with every trading parameter set from the UI.',
    stack: [
      'Python',
      'pandas',
      'NumPy',
      'Parquet',
      'FastAPI',
      'React',
      'TanStack Query',
      'Dhan API',
    ],
    repo: 'algos-dashboard',
    visual: 'equityPipeline',
    facts: [
      { value: '12', label: 'strategy plugins' },
      { value: '3', label: 'stages, one code path' },
      { value: '0', label: 'promoted to live yet' },
    ],
    marquee: [
      'Opening range breakout',
      'Supertrend',
      'Bollinger + RSI',
      'Gap fade',
      'Prev-day high/low',
      'Short straddle',
      'Weekly credit spread',
      'VWAP reversion',
      'Futures trend',
      'Equity sleeve',
    ],
  },
  {
    id: 'trade-simulator',
    title: 'Trade Simulator',
    status: 'built',
    category: 'quant',
    size: 'wide',
    description:
      'Turns a win rate and reward-to-risk into hundreds of possible equity curves, with charges for crypto, options and stocks, and Kelly position sizing.',
    stack: ['React', 'Recharts', 'Web Workers', 'Vitest'],
    repo: 'trade-simulator',
    visual: 'monteCarlo',
  },
  {
    id: 'realtime-market-events',
    title: 'Realtime Market Events',
    status: 'prototype',
    category: 'data',
    size: 'wide',
    description:
      'News and Reddit streams flow through Kafka into PyFlink jobs that tag sentiment and events, land in TimescaleDB and reach a live chart.',
    stack: [
      'Python',
      'Kafka',
      'PyFlink',
      'TimescaleDB',
      'FastAPI',
      'Lightweight Charts',
    ],
    repo: 'realtime-market-events',
    visual: 'eventFeed',
    sampleNote: 'Sample events',
    flow: ['Finnhub · Reddit', 'Kafka', 'Flink', 'TimescaleDB', 'FastAPI'],
  },
  {
    id: 'delta-exchange-dashboard',
    title: 'Delta Exchange Journal',
    status: 'built',
    category: 'quant',
    size: 'normal',
    description:
      'Upload a crypto derivatives trade export and get KPIs, cumulative P&L, win rate and monthly results with trade counts.',
    stack: ['React', 'Recharts', 'PapaParse'],
    repo: 'delta-exchange-dashboard',
    visual: 'monthlyBars',
    sampleNote: 'Sample numbers, not my trades',
  },
  {
    id: 'dinero',
    title: 'Dinero',
    status: 'active',
    category: 'fin',
    size: 'normal',
    description:
      'A privacy-first macOS app that reads bank alerts and statements and reconciles them offline, in an encrypted local database.',
    stack: ['Rust', 'Tauri v2', 'SQLCipher', 'React 19'],
    repo: 'dinero',
    visual: 'reconcile',
  },
  {
    id: '1lasthour',
    title: '1lasthour · CFA study tool',
    status: 'built',
    category: 'fin',
    size: 'wide',
    description:
      'A study companion for CFA Level 1: the full syllabus by topic, a formula library rendered with KaTeX, and cheat sheets.',
    stack: ['React 19', 'Tailwind v4', 'Zustand', 'KaTeX'],
    repo: '1lasthour',
    visual: 'formulas',
  },
];

/** Repos you plan to build. Shown as dashed "planned" cards. */
export const PLANNED_PROJECTS: PlannedProject[] = [
  {
    name: 'lob-engine',
    description:
      'A limit order book and matching engine in C++, with latency benchmarks for every order type.',
    stack: ['C++', 'CMake'],
  },
  {
    name: 'options-vol-lab',
    description:
      'Black-Scholes pricing, Greeks, implied volatility and SVI surface fits on daily NSE option chains.',
    stack: ['Python', 'SciPy'],
  },
  {
    name: 'honest-backtester',
    description:
      'An event-driven backtester with real costs, walk-forward tests and a deflated Sharpe check for overfitting.',
    stack: ['Python', 'Polars'],
  },
  {
    name: 'tick-replay',
    description:
      'Capture a live market data feed into Parquet and replay it tick for tick, exactly as it arrived.',
    stack: ['C++', 'Python'],
  },
  {
    name: 'pairs-study',
    description:
      'Cointegrated NSE stock pairs with a Kalman-filter hedge ratio, tested out of sample and written up.',
    stack: ['Python', 'statsmodels'],
  },
];

export const PROJECTS_SECTION = {
  eyebrow: '04 · Projects',
  title: 'Things I built',
  titleAccent: 'for fun & edge.',
  lede: 'Six real repos from my GitHub, from product work to market research. The moving parts in each card are illustrations, not live data.',
  benchNote:
    "Five research projects I plan to build next. They aren't on GitHub yet.",
};

/** Formulas that rotate on the 1lasthour card. */
export const FORMULAS: FormulaCard[] = [
  {
    name: 'Sharpe ratio',
    parts: ['S = ', { num: 'Rₚ − R_f', den: 'σₚ' }],
  },
  { name: 'CAPM', parts: ['E(Rᵢ) = R_f + βᵢ[E(Rₘ) − R_f]'] },
  {
    name: 'Put–call parity',
    parts: ['C + ', { num: 'K', den: '(1+r)ᵀ' }, ' = P + S₀'],
  },
  {
    name: 'Macaulay duration',
    parts: ['D = ', { num: 'Σ t · PV(CFₜ)', den: 'Σ PV(CFₜ)' }],
  },
];

/** Sample events for the Realtime Market Events card. Not real data. */
export const SAMPLE_EVENTS: { tag: string; color: string; text: string }[] = [
  { tag: 'VOL', color: '#7c5cff', text: 'Volume spike · BANKNIFTY' },
  { tag: 'NEWS', color: '#2f9be8', text: 'Earnings beat · sentiment +0.62' },
  { tag: 'GAP', color: '#f2701d', text: 'Gap up 1.8% at open' },
  { tag: 'ALERT', color: '#ef5b5b', text: 'IV crush after event' },
  { tag: 'FLOW', color: '#12a374', text: 'Unusual call buying' },
  { tag: 'NEWS', color: '#2f9be8', text: 'Rate decision · neutral' },
];

/** Sample monthly P&L for the Delta Exchange card. Not real trades. */
export const SAMPLE_MONTHS: { pnl: number; trades: number }[] = [
  { pnl: 18, trades: 14 },
  { pnl: -9, trades: 9 },
  { pnl: 26, trades: 17 },
  { pnl: 12, trades: 11 },
  { pnl: -14, trades: 12 },
  { pnl: 31, trades: 19 },
  { pnl: 8, trades: 7 },
  { pnl: 22, trades: 15 },
];
