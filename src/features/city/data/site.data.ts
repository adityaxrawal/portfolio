import type { Office } from '../engine/commuteScene';

import { links } from '@/config';

export const OWNER = {
  name: 'Aditya Rawal',
  email: links.email,
  github: links.githubLink,
  linkedIn: links.linkedInLink,
  resume: links.resumeLink,
};

export const HERO = {
  title: ['Aditya Rawal', 'Product Engineer II in Bengaluru'],
  lede: "A few years of shipping products taught me how people use data. These days I'm relearning the maths beneath it, from probability and linear algebra to modern C++, to see how markets read the same numbers.",
  photoAlt: 'Aditya Rawal, smiling, in glasses, against a cloudy sky',
  cta: { work: 'See my work', contact: 'Contact me' },
};

/** The page's sections, in order: the stations on the menu and the footer's links. */
export const STATIONS = [
  ['about', 'About'],
  ['work', 'Work'],
  ['projects', 'Projects'],
  ['research', 'Research'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
] as const;

/** The footer's words. */
export const FOOTER = {
  line: 'Good products make hard numbers feel simple. Now I’m learning the numbers behind markets.',
  heads: { sections: 'Sections', elsewhere: 'Elsewhere', hi: 'Say hi' },
  top: 'Back to top',
  hint: 'Click the ball, lamps or turntable',
  scene:
    'Aditya’s Bengaluru apartment room at night: a big window draped with fairy lights looking out over Vidhana Soudha, the moon and the Purple Line metro; Aditya at his desk with his laptop, glowing candlestick monitor, books, headphones and lamp; a football, sneakers and diamond rug on the wooden floor; a coffee table with a pizza box and steaming mug beside a beanbag, floor lamp, mini-fridge with magnets and moka pot, vinyl turntable, bookshelf, skateboard, wall clock and framed jersey',
};

/** Section headings and the one-line intros some sections have. */
export const SECTIONS = {
  about: { title: 'About' },
  work: { title: 'Work' },
  projects: {
    title: 'Projects',
    intro:
      "Five things I've built on my own time to see how data, risk and markets behave, each with a small demo.",
  },
  research: { title: 'Research' },
  skills: { title: 'Skills' },
  contact: { title: 'Get in touch' },
};

export const WHOAMI =
  'Aditya Rawal. Product Engineer II at MathCo, Bengaluru. B.Tech. CFA Level I.';

export const DESK = {
  moka: {
    brew: 'Brew a moka pot',
    brewing: 'Brewing…',
    unit: 'brewed',
  },
  plant: {
    water: 'Water the plant',
    growing: (stage: number) => `Growing, stage ${stage} of 5`,
    bloom: 'In full bloom',
  },
  shelf: {
    label: 'My bookshelf',
  },
};

/** What the cursor buddies say when clicked; the first line is their hello. */
export const BUDDY_TIPS = {
  squirrel: [
    "Hi! I'm a palm squirrel. Cubbon Park is full of us.",
    'He tests trading ideas on the NIFTY 500 after work.',
    'Dinero, his finance app, never sends your data anywhere.',
  ],
  robot: [
    'Beep. Small robot, big fan of moka pots.',
    'Aditya is learning C++ for low-latency systems.',
    '2 of his 12 trading strategies are live so far. Nothing goes live until it passes every gate.',
    'He builds enterprise analytics at MathCo.',
  ],
};

type Job = Office & {
  company: string;
  role: string;
  dates: string;
  pts: string[];
  chips: string[];
};

export const JOBS: Job[] = [
  {
    name: 'WIPRO',
    kind: 'campus',
    w: 116,
    h: 46,
    col: '#6E56E8',
    company: 'Wipro',
    role: 'Project Engineer Trainee · e-commerce',
    dates: 'Feb 2022 – Aug 2022',
    pts: [
      'An e-commerce storefront was where I first saw how a single line of code can change what every shopper pays.',
      'I built the platform from the database schema to the storefront, along with the coupon service that decided what shoppers paid at checkout.',
    ],
    chips: ['Angular', 'Node.js', 'MongoDB'],
  },
  {
    name: 'DEVELUP',
    kind: 'small',
    w: 74,
    h: 54,
    col: '#2F7FD8',
    company: 'DevelUp',
    role: 'Full Stack Developer · ed-tech',
    dates: 'Jan 2023 – Dec 2023',
    pts: [
      'Building for job seekers, I learned that speed and small details are what people remember.',
      'I rebuilt the site on Next.js so it loaded 45% faster, and made a Resume Builder that 5,000+ people used, from the first line to the last saved draft.',
      'On the front end, I built the pages people moved through, from the home page to courses and careers, and the flow that took a learner from choosing a course to paying for it.',
      'Around it sat a dashboard for tracking every job application, a job board that became 40% better at matching people to roles, and the Express and MongoDB APIs that kept it all quick.',
    ],
    chips: ['Next.js', 'React', 'Express'],
  },
  {
    name: 'LEADSQUARED',
    kind: 'mid',
    w: 92,
    h: 92,
    col: '#E8661A',
    company: 'LeadSquared',
    role: 'Software Engineer · serverless SaaS',
    dates: 'Dec 2023 – May 2025',
    pts: [
      'Working inside a CRM taught me how differently 1,000+ companies use the same product.',
      "I built features as small apps inside it, from screens that change with each person's role and company setup to serverless APIs answering about 500K requests a month.",
      'Underneath, I wrote secure Java and Node.js services and batch pipelines that carried large volumes of data through the workflows those companies run on.',
      'Every request passed through token checks, rate limits and input validation, so the data moving between those services stayed correct.',
    ],
    chips: ['AWS Lambda', 'Node.js'],
  },
  {
    name: 'MATHCO',
    kind: 'tall',
    w: 84,
    h: 124,
    col: '#12A374',
    company: 'MathCo',
    role: 'Product Engineer II · enterprise analytics',
    dates: 'Jun 2025 – now',
    pts: [
      'These days, building for executives is teaching me that a clear chart can carry more weight than a clever model.',
      "I lead the front end of an analytics dashboard used across a global enterprise client's business units and brands, from the React screens to the FastAPI services behind them.",
      'I sit between the data scientists and the people making decisions, turning their models into charts that leaders act on.',
      'Each business unit and brand reads the same dashboard differently, so every chart has to stay fast and clear for all of them.',
      'Beyond the dashboard, I own work end to end across other projects, in React, Python and Node.js, with CI/CD carrying it from commit to release.',
    ],
    chips: ['React', 'TypeScript', 'Python', 'FastAPI'],
  },
];

export const NOW_CARD = {
  title: 'Where I am now',
  meta: 'Bengaluru · 4 years',
  text: 'Four teams taught me how people, products and data fit together. Next, I want to build where those numbers move markets, from fintech products to the tools quant teams trade with.',
  talk: "Let's talk",
  builds: "See what I've built",
};

export type Channel = {
  n: string;
  t: string;
  s: string[];
  repo: string;
  note: string;
  ctrl?: boolean;
  /**
   * A real screenshot of the app, as a path under public/, e.g.
   * '/projects/dinero.png'. Shown under the demo when set.
   */
  shot?: { src: string; alt: string };
};
export const CHANNELS: Channel[] = [
  {
    n: 'VANTA',
    t: 'I built VANTA to stop trusting pretty backtests. Backtest, paper and live trading share one code path, and nothing goes live until it passes every gate.',
    s: ['Python', 'FastAPI', 'React', 'TanStack Query', 'Parquet'],
    repo: 'algos-dashboard',
    note: 'The bars are real t-statistics from my research ledger, green if they survived costs.',
  },
  {
    n: 'Dinero',
    t: "I didn't want to hand my bank statements to another cloud app. So I built Dinero for macOS, reading bank alerts and statements and reconciling them offline in an encrypted local database.",
    s: ['Rust', 'Tauri v2', 'SQLCipher', 'React 19'],
    repo: 'dinero',
    note: 'Sample entries, matched the same way Dinero reconciles them locally.',
  },
  {
    n: '1lasthour',
    t: 'Revising for CFA Level I made me want everything in one quiet tab. I built 1lasthour with the syllabus by topic, formulas rendered in KaTeX and cheat sheets for the final stretch.',
    s: ['React 19', 'Tailwind v4', 'Zustand', 'KaTeX'],
    repo: '1lasthour',
    note: 'A few cards from the deck, flipping on their own.',
  },
  {
    n: 'Trade Simulator',
    t: 'One equity curve makes a strategy look far calmer than it is. I built this to run a win rate and reward-to-risk through hundreds of paths instead, with real charges and Kelly sizing.',
    s: ['React', 'Recharts', 'Web Workers'],
    repo: 'trade-simulator',
    note: 'Move the sliders. The Monte Carlo runs live in your browser.',
    ctrl: true,
  },
  {
    n: 'Realtime Market Events',
    t: 'I wanted to see what happens between a headline landing and a chart moving. News and Reddit streams run through Kafka and PyFlink for sentiment, land in TimescaleDB and show up live.',
    s: ['Python', 'Kafka', 'PyFlink', 'TimescaleDB'],
    repo: 'realtime-market-events',
    note: 'These packets are sample events, not a live feed.',
  },
];

/** Real t-statistics from the research ledger; `ok` survived costs. */
export const SIGNALS: [string, number, boolean][] = [
  ['MOM 12-1', 4.35, true],
  ['52W HIGH', 3.6, true],
  ['LOW-VOL', 3.3, true],
  ['REV 5D', 4.16, false],
  ['INTRA MOM', 6.4, false],
];

/** CFA Level I formulas, shown on the TV's formula channel: name and formula. */
export const FORMULAS: [string, string][] = [
  ['Sharpe ratio', 'S = (Rp − Rf) / σp'],
  ['CAPM', 'E(Ri) = Rf + β[E(Rm) − Rf]'],
  ['Put–call parity', 'C + K/(1+r)^T = P + S₀'],
  ['Gordon growth', 'V₀ = D₁ / (r − g)'],
  ['Macaulay duration', 'D = Σ t·PV(CFt) / Σ PV(CFt)'],
  ['Modified duration', 'ModD = MacD / (1 + y)'],
  ['Holding period return', 'HPR = (P₁ − P₀ + D₁) / P₀'],
  ['Expected loss', 'EL = PD × LGD × EAD'],
];

/** A book on the desk shelf. `spine` is the short title printed down the
 * spine; `thick` is the spine width in pixels and `tall` its height. */
type Book = {
  id: string;
  title: string;
  spine: string;
  author: string;
  shelf?: string;
  color: string;
  ink: string;
  thick: number;
  tall: number;
};

/** CFA Level I, then the core starter books from my quant roadmap. */
export const BOOKS: Book[] = [
  {
    id: 'cfa',
    title: 'CFA Level I Curriculum',
    spine: 'CFA Level I',
    author: 'CFA Institute',
    color: '#1e5db0',
    ink: '#eaf0fa',
    thick: 44,
    tall: 178,
  },
  {
    id: 'strang',
    title: 'Introduction to Linear Algebra',
    spine: 'Linear Algebra',
    author: 'Gilbert Strang',
    shelf: 'Maths',
    color: '#3f6b4f',
    ink: '#eef3e6',
    thick: 40,
    tall: 170,
  },
  {
    id: 'meyers',
    title: 'Effective Modern C++',
    spine: 'Effective Modern C++',
    author: 'Scott Meyers',
    shelf: 'C++',
    color: '#b5452f',
    ink: '#fff1e6',
    thick: 30,
    tall: 160,
  },
  {
    id: 'ross',
    title: 'A First Course in Probability',
    spine: 'Probability',
    author: 'Sheldon Ross',
    shelf: 'Probability',
    color: '#e3d7b8',
    ink: '#2a2118',
    thick: 46,
    tall: 182,
  },
  {
    id: 'mosteller',
    title: 'Fifty Challenging Problems in Probability',
    spine: 'Fifty Problems',
    author: 'Frederick Mosteller',
    shelf: 'Puzzles',
    color: '#d9a93f',
    ink: '#2a1d10',
    thick: 24,
    tall: 148,
  },
  {
    id: 'zhou',
    title: 'A Practical Guide to Quantitative Finance Interviews',
    spine: 'Quant Interviews',
    author: 'Xinfeng Zhou',
    shelf: 'Interviews',
    color: '#5b6248',
    ink: '#f0ecdc',
    thick: 34,
    tall: 164,
  },
  {
    id: 'natenberg',
    title: 'Option Volatility and Pricing',
    spine: 'Option Volatility',
    author: 'Sheldon Natenberg',
    shelf: 'Options',
    color: '#7a3b2e',
    ink: '#f6e6d8',
    thick: 42,
    tall: 176,
  },
];

export const LEDGER = {
  intro:
    'Testing trading ideas on the NIFTY 500 is teaching me how easily a good-looking chart can lie. I write the rules down before running 2011 to 2025, include real costs and drop whatever fails.',
  board:
    'MOM 12-1 T=4.35 OK  *  52W HIGH T=3.60 OK  *  LOW-VOL T=3.30 OK  *  REV 5D T=4.16 FAIL AFTER COSTS  *  INTRA MOM T=6.40 FAIL AFTER COSTS  *  EQUITY SLEEVE: OOS SHARPE 0.27, PBO 0.39, VERDICT CLOSED  *  ',
  facts: [
    ['12', 'strategy plugins built in VANTA'],
    ['2', 'live so far'],
    ['4,161', 'backend tests behind the platform'],
    ['t = 4.35', '12-1 momentum, after real costs'],
  ] as [string, string][],
};

export const SKILLS: [group: string, items: string[]][] = [
  ['Front end', ['React', 'TypeScript', 'Next.js']],
  ['Back end', ['Python', 'FastAPI', 'Node.js']],
  ['Data and infra', ['PostgreSQL', 'Kafka', 'AWS Lambda', 'Docker']],
  ['Systems', ['Rust', 'C++ (learning)']],
];

export const CONTACT = {
  intro:
    "If you're building fintech or quant tooling, I'd like to hear about it.",
  alsoWrite: 'You can also write to',
  fields: {
    from: 'From',
    replyTo: 'Reply to',
    subject: 'Subject',
    letter: 'Your letter',
    namePlaceholder: 'Your name',
    emailPlaceholder: 'you@example.com',
    subjectPlaceholder: 'What is this about?',
    letterPlaceholder: 'Hi Aditya, …',
  },
  errors: {
    name: 'Tell me your name.',
    nameLength: 'Name must be 2–100 characters.',
    nameFormat: 'Letters, spaces, hyphens, and apostrophes only.',
    email: 'That email looks off.',
    emailLength: 'Email address is too long.',
    subject: 'Add a subject (3+ characters).',
    msg: 'A few more words, please (10+ characters).',
    rateLimit: 'Daily post limit reached (5/day). Please come back tomorrow.',
  },
  send: 'Send',
  sending: 'Sending…',
  copy: 'Copy',
  elsewhere: 'Other ways to reach me',
  resume: 'Open the PDF',
  copied: 'Email address copied',
  counter: 'Sends straight to my inbox',
  status: {
    idle: 'Post box open. Waiting for your letter',
    riding: 'Riding to the post box…',
    waiting: 'Waiting at the post box…',
    slow: 'Waking up the post office…',
    done: 'Delivered. I will reply soon',
    error: 'Delivery failed. Your letter is safe',
    limited: 'Daily post limit reached. Try tomorrow',
  },
  successBanner: 'Your letter is delivered. I will get back to you soon.',
  toast: 'Letter delivered',
  errorToast: 'Could not deliver your letter',
};
