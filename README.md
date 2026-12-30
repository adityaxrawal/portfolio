# Aditya Rawal — Portfolio

Product Engineer II in Bengaluru, building analytics products and learning the maths beneath markets. This repo is the site at [www.adityarawal.com](https://www.adityarawal.com): an 8-bit Bengaluru drawn in code on canvases.

[![Aditya Rawal, Product Engineer II in Bengaluru, over a pixel Bengaluru street at night with the metro passing](./public/og-image.png)](https://www.adityarawal.com)

[www.adityarawal.com](https://www.adityarawal.com) · [GitHub](https://github.com/adityaxrawal) · [LinkedIn](https://www.linkedin.com/in/adityaxrawal) · [X](https://x.com/adityaxrawal) · [ar.adityarawal@gmail.com](mailto:ar.adityarawal@gmail.com) · [Résumé](https://drive.google.com/file/d/1BKaLx-V_5_cuThkhpN0rVvw6AEKo1VdV/view?usp=sharing)

## About
I'm Aditya Rawal, a Product Engineer II at MathCo in Bengaluru. B.Tech. CFA Level I.

A few years of shipping products taught me how people use data. These days I'm relearning the maths beneath it, from probability and linear algebra to modern C++, to see how markets read the same numbers. Four teams taught me how people, products and data fit together; next, I want to build where those numbers move markets, from fintech products to the tools quant teams trade with.

## Work
| Company | Role | Dates | What I worked on |
| --- | --- | --- | --- |
| MathCo | Product Engineer II · enterprise analytics | Jun 2025 – now | Lead the front end of an analytics dashboard used across a global enterprise client's business units and brands, from the React screens to the FastAPI services behind them. Own work end to end across other projects in React, Python and Node.js with CI/CD. |
| LeadSquared | Software Engineer · serverless SaaS | Dec 2023 – May 2025 | Built role-aware apps inside a CRM used by 1,000+ companies, serverless AWS Lambda APIs answering about 500K requests a month, and Java and Node.js services and batch pipelines behind token checks, rate limits and input validation. |
| DevelUp | Full Stack Developer · ed-tech | Jan 2023 – Dec 2023 | Rebuilt the site on Next.js so it loaded 45% faster. Built a Resume Builder used by 5,000+ people, course and checkout flows, an application tracker, a job board 40% better at matching roles, and the Express and MongoDB APIs behind them. |
| Wipro | Project Engineer Trainee · e-commerce | Feb 2022 – Aug 2022 | Built an e-commerce platform from the MongoDB schema to the Angular storefront, along with the coupon service that decided what shoppers paid at checkout. |

## Projects
Five things I've built on my own time to see how data, risk and markets behave, each with a small demo on the site.

| Project | Stack | What it does |
| --- | --- | --- |
| VANTA *(private repo · [report](./public/reports/vanta-nifty500.html))* | Python, FastAPI, React, TanStack Query, Parquet | I built VANTA to stop trusting pretty backtests. Backtest, paper and live trading share one code path, and nothing goes live until it passes every gate. |
| [Dinero](https://github.com/adityaxrawal/dinero) *([case study](./public/projects/dinero.html))* | Rust, Tauri v2, SQLCipher, React 19 | I didn't want to hand my bank statements to another cloud app. So I built Dinero for macOS, reading bank alerts and statements and reconciling them offline in an encrypted local database. |
| [1lasthour](https://github.com/adityaxrawal/1lasthour) *([live](https://1lasthour.vercel.app))* | React 19, Tailwind v4, Zustand, KaTeX | Revising for CFA Level I made me want everything in one quiet tab. I built 1lasthour with the syllabus by topic, formulas rendered in KaTeX and cheat sheets for the final stretch. |
| [Trade Simulator](https://github.com/adityaxrawal/trade-simulator) *([live](https://trade-simulator-mocha.vercel.app))* | React, Recharts, Web Workers | One equity curve makes a strategy look far calmer than it is. I built this to run a win rate and reward-to-risk through hundreds of paths instead, with real charges and Kelly sizing. |
| [Realtime Market Events](https://github.com/adityaxrawal/realtime-market-events) | Python, Kafka, PyFlink, TimescaleDB | I wanted to see what happens between a headline landing and a chart moving. News and Reddit streams run through Kafka and PyFlink for sentiment, land in TimescaleDB and show up live. |

## Research
Testing trading ideas on the NIFTY 500 is teaching me how easily a good-looking chart can lie. I write the rules down before running 2011 to 2025, include real costs and drop whatever fails.

- 12 strategy plugins built in VANTA
- 0 promoted to live yet
- 4,161 backend tests behind the platform
- Equity sleeve: OOS Sharpe `0.27`, PBO `0.39`, verdict FAIL ([full report](./public/reports/vanta-nifty500.html))

| Signal | t-statistic | After costs |
| --- | --- | --- |
| `MOM 12-1` | `4.35` | Survived costs |
| `52W HIGH` | `3.60` | Survived costs |
| `LOW-VOL` | `3.30` | Survived costs |
| `REV 5D` | `4.16` | Failed after costs |
| `INTRA MOM` | `6.42` | Failed after costs |

## Skills and reading
| Area | Tools |
| --- | --- |
| Front end | React, TypeScript, Next.js |
| Back end | Python, FastAPI, Node.js |
| Data and infra | PostgreSQL, Kafka, AWS Lambda, Docker |
| Systems | Rust, C++ (learning) |

On the bookshelf: *CFA Level I Curriculum*, *Introduction to Linear Algebra* (Strang), *Effective Modern C++* (Meyers), *A First Course in Probability* (Ross), *Fifty Challenging Problems in Probability* (Mosteller), *A Practical Guide to Quantitative Finance Interviews* (Zhou), and *Option Volatility and Pricing* (Natenberg).

## The page
8-bit Bengaluru: the portfolio as a living pixel city. Every scene (the skyline at the real time in Bengaluru, the metro, the commute through each job, the desk, the TV, the footer, the cursor robot or squirrel) is drawn in code on canvases.

- Real-time Bengaluru skyline with a time scrubber, a `Now` reset and a 10-second day-lapse. Click a vehicle to honk, the metro to hear the next station, or the sky for a kite or a shooting star.
- A desk with a moka pot, a five-stage plant, a bookshelf (click a spine or use the arrow keys to pull a book out), and a small terminal (`help`, `whoami`, `work`, `projects`, `ledger`, `notes`, `resume`, `contact`, `ls`, `clear`).
- The work history as a commute between offices, and a TV with five project channels, real ledger bars, CFA Level I formulas and a live Monte Carlo in the browser.
- A command menu (`Cmd+K` or `Ctrl+K`) to jump between sections, run a day in the city, brew a moka pot, pull a book, swap the cursor buddy, toggle sound or copy the email address.
- A robot or palm squirrel cursor buddy on desktop pointer devices, saved in `localStorage`.
- A contact post box that sends messages directly through the portfolio backend API.
- Respects `prefers-reduced-motion`, follows light and dark themes, supports keyboard navigation, and ships web-app manifest icons for home-screen shortcuts (the legacy offline service worker is intentionally retired so deployments never serve stale assets).

Built with React 19, Vite 8 and TypeScript 6. Tests use Vitest and Testing Library on jsdom. Linting, formatting and git hooks use ESLint (`no-secrets`, `jsx-a11y`, `import/order`), Prettier, Husky and `lint-staged`. Hosted on Vercel with `@vercel/analytics`.

## Prerequisites
- Node.js 24 (`engines.node` is `24.x`)
- pnpm 12

## Setup
```bash
git clone https://github.com/adityaxrawal/portfolio.git
cd portfolio
pnpm install
pnpm dev        # → http://localhost:3000
```

## Scripts
```bash
pnpm dev           # Development server on port 3000 (also pnpm start)
pnpm build         # Production build to dist/ (splits react-core and vendor chunks)
pnpm preview       # Preview production build
pnpm lint          # ESLint with unused-disable reporting
pnpm type-check    # TypeScript check (tsc --noEmit)
pnpm format        # Prettier write on src/
pnpm format:check  # Prettier check on src/
pnpm test          # Vitest in watch mode
pnpm test:ci       # Single Vitest run for CI (--passWithNoTests)
pnpm test:e2e      # Playwright E2E smoke + Axe suite
```

Before opening a pull request, run the same checks CI runs:

```bash
pnpm lint && pnpm type-check && pnpm format:check && pnpm test:ci && pnpm build && pnpm test:e2e
```

## Editing content
All copy and numbers live in `src/features/city/data/site.data.ts`, so content changes never touch layout code. Profile links live in `src/config/index.ts`. Canvas colours are in `src/features/city/engine/theme.ts`; page colours (light and dark Monsoon blue tokens) are at the top of `src/features/city/styles/base.css`, with one stylesheet per section imported from `src/features/city/styles/index.css`. Fonts: Pixelify Sans for display text, the system font for reading text.

## Architecture
```
src/app/                    → Entry point, app shell, History API router, error boundary, analytics, useAppReady for the loader
src/config/                 → Profile links (GitHub, LinkedIn, X, email, résumé)
src/components/ui/          → App-wide UI (pixel loader, error fallback)
src/features/city/          → The portfolio page
  assets/                   → Portrait photo and pixel portrait
  data/                     → All the words and numbers (site.data.ts)
  engine/                   → Canvas scenes (city, commute, footer, metro, tv, post, buddy) and pixel helpers
  sections/                 → One React component per section, plus desk, TV, contact and overlays
  hooks/, lib/              → Frame loop, sizing, media queries, reduced motion, sound, events
  styles/                   → Page styles, one file per section (Monsoon blue)
src/features/notes/         → Field notes SPA (/notes, /notes/:slug), filtering, TOC, and scoped styles
public/reports/             → Static research reports (e.g. vanta-nifty500.html)
public/projects/            → Static architecture case studies (e.g. dinero.html)
test/e2e/                   → Playwright smoke, redirect, overflow, SW kill-switch, and Axe checks
```

Tests sit next to the code they cover: `src/features/city/CityPage.test.tsx` (sections, terminal, bookshelf, form validation, buddy switch, time bar, moka pot, ledger command and nav), `src/features/city/engine/pixel.test.ts` and `src/features/city/engine/scenes.test.ts`.

## CI and deployment
- `prod-fe` is the live site. Vercel builds only this branch (`ignoreBuildStep` in `vercel.json`) and serves `dist/` with `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, immutable caching on `/assets/*`, and revalidation on HTML and `/sw.js`.
- New versions are built on `dev-fe*` branches and merged into `prod-fe` by pull request once they're ready.
- GitHub Actions (`.github/workflows/ci.yml`) runs `pnpm install --frozen-lockfile`, lint, type-check, format check, `test:ci` and build on every push and pull request to `dev-fe*` and `prod-fe`, on Node 24 and pnpm 12.

## Get in touch
If you're building fintech or quant tooling, I'd like to hear about it.

[ar.adityarawal@gmail.com](mailto:ar.adityarawal@gmail.com) · [LinkedIn](https://www.linkedin.com/in/adityaxrawal) · [GitHub](https://github.com/adityaxrawal) · [@adityaxrawal](https://x.com/adityaxrawal)
