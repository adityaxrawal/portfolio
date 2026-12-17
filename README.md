# Aditya Rawal — Portfolio

React 19 + Vite 8 + TypeScript 6 portfolio site.

## Prerequisites
- Node.js >=20
- pnpm >= 9

## Setup
```bash
pnpm install
pnpm dev        # → http://localhost:3000
```

## Scripts
```bash
pnpm dev           # Development server
pnpm build         # Production build
pnpm preview       # Preview production build
pnpm lint          # ESLint
pnpm type-check    # TypeScript check
pnpm test          # Vitest
```

## GitHub data
The projects section reads live data from `/api/github-activity`. Set
`GITHUB_TOKEN` and `GITHUB_USERNAME` in `.env` for `pnpm dev`, and in Vercel for
production.

## Editing content
Each section keeps its copy in a `*.data.ts` file inside
`src/features/sky/sections/<name>/`, so content changes never touch layout code.

## Architecture
```
src/app/                  → Entry point, app shell, loading state
src/config/               → Routes and profile links
src/components/ui/        → App-wide UI (sky loader, error fallback)
src/features/sky/         → The portfolio page
  sections/<name>/        → One folder per section: components, data, types, styles
  shared/                 → Components, helpers and styles used across sections
  hooks/                  → Page-wide behaviour (reveal, scroll, magnetic buttons)
api/                      → Vercel serverless functions (GitHub activity)
scripts/                  → Dev server middleware and tooling
```
