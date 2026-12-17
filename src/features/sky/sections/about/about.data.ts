/**
 * @file about.data.ts
 * @description The "two desks" section: engineering and trading, plus the
 * headline numbers. The numbers match the work history in the classic
 * page's `features/work/constants/workExperience.ts`.
 */
import type { AboutContent } from './about.types';

export const ABOUT: AboutContent = {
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
};
