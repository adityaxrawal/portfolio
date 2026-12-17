/**
 * @file about.data.ts
 * @description The about section: the engineering side, the markets side
 * and the headline numbers. Keep the numbers in step with `work/work.data.ts`.
 */
import type { AboutContent } from './about.types';

export const ABOUT: AboutContent = {
  eyebrow: '01 · About',
  title: 'I build products',
  titleAccent: 'people use,',
  titleAfter: ' and study markets on the side.',
  lede: "Years of shipping products taught me how data moves. Markets taught me to ask what it's worth. Most days I'm a full-stack engineer; in my own time I read, test ideas and work through the CFA.",
  engineering: {
    tag: 'The engineering side',
    title: 'Products people use every day',
    points: [
      'Front-end architecture for an analytics dashboard used by executives at Mars Inc.',
      'Serverless Node.js APIs handling about 500K requests a month.',
      'React, TypeScript, Python, FastAPI, AWS, from schema to pixel.',
    ],
  },
  trading: {
    tag: 'The markets side',
    title: 'Markets, models and the CFA',
    points: [
      'Trade Nifty and BankNifty options on the side, mostly spreads and multi-leg structures.',
      'Built a BTCUSD price-action strategy in Node.js, backtested and run live.',
      'CFA candidate, reading portfolio theory and learning C++.',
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
