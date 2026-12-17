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
  accent: 'curious',
  lineTwo: 'about markets.',
  sub: "I've been shipping products since 2020: analytics dashboards, serverless APIs and data pipelines. Outside work I study markets as a CFA candidate and build my own research tools.",
  rotatingPrefix: 'currently building',
  rotatingWords: [
    'analytics dashboards',
    'serverless APIs',
    'data pipelines',
    'full-stack products',
    'research tools',
  ],
  badges: [
    'Product Engineer II · MathCo',
    'Full-stack · React · Python',
    'CFA candidate',
    'Markets & research',
  ],
  buttons: [
    { label: 'Know more about me', href: '#about' },
    { label: 'Hire me', href: '#contact' },
  ],
};

export const BOARDING_PASS: BoardingPassContent = {
  from: 'SWE',
  fromNote: 'FROM · 2020',
  to: 'NXT',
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
  { symbol: 'POSTGRES', mark: '▲', note: 'data' },
  { symbol: 'NODE', mark: '▲', note: '500K req/mo' },
  { symbol: 'AWS λ', mark: '▲', note: 'serverless' },
  { symbol: 'C++', mark: '▲', note: 'learning' },
  { symbol: 'BTCUSD', mark: '▲', note: '15m / 1h' },
  { symbol: 'CFA', mark: '▲', note: 'candidate' },
  { symbol: 'VOL SURFACE', mark: '◆', note: 'next build' },
];
