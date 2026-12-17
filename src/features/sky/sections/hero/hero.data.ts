/**
 * @file hero.data.ts
 * @description Hero copy, the boarding pass and the ticker tape. Edit freely;
 * the hero components read from here.
 */
import type {
  BoardingPassContent,
  HeroContent,
  TickerItem,
} from './hero.types';

export const HERO: HeroContent = {
  eyebrow: 'Product Engineer II at MathCo',
  lineOne: 'Engineer by trade,',
  accent: 'trader',
  lineTwo: 'by obsession.',
  sub: "I've been shipping products since 2020: analytics dashboards, serverless APIs and data pipelines. Now I'm pointing that engineering at markets, on my way to becoming a quant trader and researcher.",
  rotatingPrefix: 'currently building',
  rotatingWords: [
    'trading systems',
    'backtesting engines',
    'analytics dashboards',
    'volatility models',
    'data pipelines',
  ],
  badges: [
    '4 companies',
    'since 2020',
    'CFA candidate',
    'options · volatility · systematic',
  ],
};

export const BOARDING_PASS: BoardingPassContent = {
  from: 'SWE',
  fromNote: 'FROM · 2020',
  to: 'QNT',
  toNote: 'TO · NEXT',
  passenger: 'A. RAWAL',
  flight: 'AR-2026',
  seat: '1A',
  photoAlt: 'Aditya Rawal, smiling, in glasses, against a cloudy sky',
};

/** The rotated ticker tape under the hero. */
export const TICKER: TickerItem[] = [
  { symbol: 'ADTY.ENG', mark: '▲', note: 'since 2020' },
  { symbol: 'REACT', mark: '▲', note: 'core' },
  { symbol: 'TYPESCRIPT', mark: '▲', note: 'daily' },
  { symbol: 'PYTHON', mark: '▲', note: 'FastAPI' },
  { symbol: 'NODE', mark: '▲', note: '500K req/mo' },
  { symbol: 'AWS λ', mark: '▲', note: 'serverless' },
  { symbol: 'C++', mark: '▲', note: 'learning' },
  { symbol: 'BLACK–SCHOLES', mark: 'σ', note: 'priced live' },
  { symbol: 'NIFTY OPT', mark: '◆', note: 'spreads' },
  { symbol: 'BTCUSD', mark: '▲', note: '15m / 1h' },
  { symbol: 'CFA', mark: '▲', note: 'candidate' },
  { symbol: 'VOL SURFACE', mark: '◆', note: 'next build' },
  { symbol: 'MANUAL TRADING', mark: '▼', note: '→ systematic', down: true },
];
