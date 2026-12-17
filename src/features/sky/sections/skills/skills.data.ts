/**
 * @file skills.data.ts
 * @description Skill clouds, strengths and the "on the runway" list.
 * Each skill's `icon` is a key in `components/skills/skillIcons.ts`.
 */
import type { RunwayItem, SkillCloud } from './skills.types';

export const SKILLS_SECTION = {
  eyebrow: '06 · Skills',
  title: 'My stack,',
  titleAccent: 'in the clouds.',
  lede: "Five clusters. Four of them pay the bills today; the dark one is where I'm headed.",
  runwayTitle: 'On the runway now',
};

export const SKILL_CLOUDS: SkillCloud[] = [
  {
    title: 'Languages',
    note: 'What I think in.',
    skills: [
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Python', icon: 'python' },
      { name: 'Java', icon: 'java' },
      { name: 'C++ · learning', icon: 'cplusplus' },
    ],
  },
  {
    title: 'Frontend',
    note: 'Interfaces that explain data.',
    skills: [
      { name: 'React', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'Angular', icon: 'angular' },
      { name: 'Tailwind CSS', icon: 'tailwind' },
      { name: 'Data viz', icon: 'chart' },
    ],
  },
  {
    title: 'Backend',
    note: 'APIs that stay up.',
    skills: [
      { name: 'Node.js', icon: 'node' },
      { name: 'Express', icon: 'express' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Spring Boot', icon: 'spring' },
      { name: 'REST', icon: 'rest' },
      { name: 'Microservices', icon: 'boxes' },
      { name: 'JWT', icon: 'jwt' },
    ],
  },
  {
    title: 'Data & cloud',
    note: 'Where it all runs.',
    skills: [
      { name: 'PostgreSQL', icon: 'postgres' },
      { name: 'MongoDB', icon: 'mongodb' },
      { name: 'Redis', icon: 'redis' },
      { name: 'Kafka', icon: 'kafka' },
      { name: 'AWS Lambda', icon: 'lambda' },
      { name: 'S3', icon: 'archive' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Terraform', icon: 'terraform' },
      { name: 'GitHub Actions', icon: 'githubActions' },
    ],
  },
  {
    title: 'Quant & markets',
    note: "Where I'm going.",
    dark: true,
    skills: [
      { name: 'Options pricing', icon: 'calculator' },
      { name: 'Black–Scholes & Greeks', icon: 'sigma' },
      { name: 'Volatility modelling', icon: 'activity' },
      { name: 'Portfolio theory', icon: 'pie' },
      { name: 'Factor models', icon: 'layers' },
      { name: 'Hypothesis testing', icon: 'flask' },
      { name: 'Backtesting', icon: 'history' },
      { name: 'Price action', icon: 'candles' },
    ],
  },
];

export const STRENGTHS: string[] = [
  'System design',
  'API engineering',
  'Cloud native',
  'Data pipelines',
  'Full-stack',
  'Problem solving',
];

export const RUNWAY: RunwayItem[] = [
  { title: 'C++', note: 'for low-latency systems' },
  { title: 'DSA', note: 'daily LeetCode reps' },
  { title: 'Maths', note: 'probability, stats, calculus again' },
  { title: 'CFA', note: 'the finance foundation' },
  { title: 'Vol surfaces', note: 'from NSE option data' },
];
