/**
 * @file profile.ts
 * @description Who you are: hero copy, boarding pass, the two desks, headline
 * numbers and contact details. Edit freely; components read from here.
 */
import { links } from '@/config';

import type { Profile, TickerItem } from '../types';

export const PROFILE: Profile = {
  name: 'Aditya Rawal',
  shortName: 'aditya',
  email: 'ar.adityarawal@gmail.com',
  timezone: 'Asia/Kolkata',
  location: 'India',
  socials: [
    { label: 'GitHub', href: 'https://github.com/adityaxrawal' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/adityaxrawal' },
  ],
  hero: {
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
  },
  boardingPass: {
    from: 'SWE',
    fromNote: 'FROM · 2020',
    to: 'QNT',
    toNote: 'TO · NEXT',
    passenger: 'A. RAWAL',
    flight: 'AR-2026',
    seat: '1A',
    photoAlt: 'Aditya Rawal, smiling, in glasses, against a cloudy sky',
  },
  about: {
    eyebrow: '01 · Two desks',
    title: 'I ship software by day and',
    titleAccent: 'read the tape',
    lede: "Years of shipping products taught me how data moves. Markets taught me what it's worth. I'm putting the two together: engineering rigour on one side, options, volatility and systematic strategies on the other.",
    engineering: {
      tag: 'The engineering desk',
      title: 'Products people use every day',
      points: [
        'Front-end architecture for an analytics dashboard used by executives at Mars Inc.',
        'Serverless Node.js APIs handling about 500K requests a month.',
        'React, TypeScript, Python, FastAPI, AWS, from schema to pixel.',
      ],
    },
    trading: {
      tag: 'The trading desk',
      title: 'Markets, models and edge',
      points: [
        'Trades Nifty and BankNifty options: debit spreads, multi-leg structures and strangles.',
        'Built a BTCUSD price-action strategy in Node.js, backtested and run live.',
        'Reading Black–Scholes, Markowitz, Sharpe, Fama and Ross. Learning C++.',
      ],
    },
    stats: [
      {
        value: 4,
        label: 'companies',
        note: 'Wipro → DevelUp → LeadSquared → MathCo',
      },
      {
        value: 500,
        suffix: 'K',
        label: 'API requests a month',
        note: 'serverless at LeadSquared',
      },
      {
        value: 5000,
        suffix: '+',
        label: 'Resume Builder users',
        note: 'built at DevelUp',
      },
      {
        value: 45,
        suffix: '%',
        label: 'faster page loads',
        note: 'DevelUp main site rebuild',
      },
    ],
  },
  contact: {
    eyebrow: '08 · Contact',
    lineOne: 'Got a problem',
    accent: 'numbers',
    lineTwo: 'in it?',
    // PLACEHOLDER: this wording came from the mockup, not from Aditya.
    // Replace it with the roles you want to be contacted about.
    roles:
      'Open to quant developer and quant research roles, and to product engineering roles in trading or fintech.',
    // PLACEHOLDER: the repo has no public/resume.pdf yet. Add your résumé
    // there (the same file the classic page's header links to).
    resumeHref: links.resumeLink,
    resumeFileName: 'Aditya-Rawal-resume.pdf',
    formNote:
      'Opens your email app with the message filled in. Nothing is sent from this page.',
  },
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

/** Section links in the floating nav. `keep` stays visible on small screens. */
export const NAV_LINKS: { id: string; label: string; keep?: boolean }[] = [
  { id: 'work', label: 'Work' },
  { id: 'quant', label: 'Quant', keep: true },
  { id: 'projects', label: 'Projects' },
  { id: 'notes', label: 'Notes' },
  { id: 'skills', label: 'Skills' },
  { id: 'flight', label: 'Flight plan' },
];
