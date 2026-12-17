/**
 * @file work.data.ts
 * @description The work history shown in the sideways "flight log".
 * Add a job by adding an object to `JOBS`; order is oldest first.
 * Each job picks one `visual` kind (see `JobVisual` in work.types.ts).
 * Dates and figures match the classic page's
 * `src/features/work/constants/workExperience.ts`; keep the two in step.
 */
import type { Job, WorkSection } from './work.types';

export const JOBS: Job[] = [
  {
    code: 'WIP',
    company: 'Wipro',
    companyUrl: 'https://www.wipro.com/',
    role: 'Software Engineer · e-commerce',
    start: 'Feb 2020',
    end: 'May 2021',
    shortYear: "'20",
    color: '#7c5cff',
    points: [
      'Built an e-commerce platform on the MEAN stack, from database schemas to the Angular front end.',
      'Designed a coupon microservice to track sales and promotions.',
      'Wrote the REST APIs for authentication and product management.',
      'Kept the architecture secure and scalable as features grew.',
    ],
    chips: ['Angular', 'Node.js', 'Express', 'MongoDB', 'Microservices'],
    visual: {
      kind: 'serviceMap',
      caption: 'WHAT I BUILT · SERVICE MAP',
      client: 'Angular client',
      gateway: 'API gateway',
      services: ['auth', 'products', 'coupons ★'],
      highlight: 2,
      store: 'MongoDB',
    },
  },
  {
    code: 'DVU',
    company: 'DevelUp',
    companyUrl: 'https://www.develup.com/',
    role: 'Software Engineer · ed-tech platform',
    start: 'Jun 2021',
    end: 'Dec 2022',
    shortYear: "'21",
    color: '#2f9be8',
    points: [
      'Rebuilt the main site on Next.js, React and Express, cutting page load time by 45%.',
      'Shipped pages that raised user interaction by 30%.',
      'Built a job search board with 40% better match accuracy.',
      'Built a Resume Builder that 5,000+ people used, plus an internal retention dashboard.',
    ],
    chips: ['Next.js', 'React', 'Express', 'Performance', 'UI/UX'],
    visual: {
      kind: 'beforeAfter',
      caption: 'WHAT I SHIPPED · BEFORE → AFTER',
      bars: [
        {
          label: 'Page load, before',
          value: '100%',
          width: 100,
          color: '#b9d7f0',
        },
        { label: 'Page load, after', value: '−45%', width: 55 },
        {
          label: 'User interaction',
          value: '+30%',
          width: 78,
          color: '#12b981',
        },
        {
          label: 'Job match accuracy',
          value: '+40%',
          width: 84,
          color: '#ffb547',
        },
      ],
      kpis: [
        { value: 5000, suffix: '+', label: 'resumes built' },
        { value: 45, suffix: '%', label: 'faster loads' },
      ],
    },
  },
  {
    code: 'LSQ',
    company: 'LeadSquared',
    companyUrl: 'https://www.leadsquared.com/',
    role: 'Software Engineer · serverless SaaS',
    start: 'Dec 2022',
    end: 'Mar 2024',
    shortYear: "'22",
    color: '#f2701d',
    points: [
      'Built a faster, cheaper web app on AWS Lambda.',
      'Built and ran REST APIs in Node.js and Express serving about 500K requests a month.',
      'Integrated third-party APIs instead of rebuilding them.',
      'Reviewed code for security and maintainability across teams.',
    ],
    chips: ['AWS Lambda', 'Node.js', 'Express', 'Serverless', 'REST'],
    visual: {
      kind: 'requestFlow',
      caption: 'WHAT I RAN · REQUEST FLOW',
      label: '~500K requests / month',
    },
  },
  {
    code: 'MTH',
    company: 'MathCo',
    companyUrl: 'https://themathcompany.com/',
    role: 'Product Engineer II · analytics for Mars Inc.',
    start: 'Jan 2024',
    end: 'Present',
    shortYear: "'24",
    color: '#12a374',
    points: [
      'Lead the front-end architecture of a high-impact analytics dashboard for Mars Inc.',
      'Work with data scientists to turn their models into visuals executives act on.',
      'Build the Python and FastAPI REST APIs behind the React and TypeScript front end.',
    ],
    chips: ['React', 'TypeScript', 'Python', 'FastAPI', 'Data viz'],
    visual: {
      kind: 'dashboard',
      caption: 'WHAT I BUILD · DASHBOARD (ILLUSTRATIVE)',
      tiles: [
        { title: 'KPI', note: 'model output' },
        { title: 'Trend', note: 'by market' },
        { title: 'Drill', note: 'to SKU' },
      ],
      bars: [40, 65, 52, 80, 60, 92, 74],
    },
  },
];

export const WORK_SECTION: WorkSection = {
  eyebrow: '02 · Flight log',
  title: 'Four stops,',
  titleAccent: 'one direction.',
  intro: {
    eyebrow: 'Boarding',
    title: 'Every stop added a',
    titleAccent: 'new instrument.',
    lede: 'From microservices to serverless to analytics. Scroll to fly through each one and see what I actually built there.',
  },
  next: {
    eyebrow: 'Next stop · QNT',
    title: 'Quant developer, then',
    titleAccent: 'trader & researcher.',
    note: 'The same engineering, now aimed at pricing, risk and signals.',
    cta: 'Open the quant desk ↓',
  },
};
