---
name: Portfolio Refactor Plan
overview: A single-branch, behavior-preserving engineering refactor of `src/features/`, `src/components/`, Work v2, and related shared layers—improving architecture, types, performance, and DX while keeping all legacy paths in place (documented as deprecated, not deleted).
todos:
  - id: foundation
    content: "Phase A: docs/LEGACY, import normalization, shared types, githubStats service/hook, routes extraction, ErrorBoundary"
    status: completed
  - id: work-v2
    content: "Phase B1/B2: Split JobContent, lazy architecture panels, decouple arch CSS, migrate architecture JSX→TSX, Work scroll hook"
    status: completed
  - id: hero-contact
    content: "Phase B3/B4: Split Lanyard + HeroSection hook wiring; split ContactForm; adopt useModalState if parity proven"
    status: completed
  - id: shared-features
    content: "Phase B5/B6/B7: Companies hook extract, SnapLayout/Footer/Technology polish, shared SECTION_IMPORTS for PortfolioPage/MainContent"
    status: completed
  - id: state-perf-vite
    content: "Phase C/D: Context selectors, memoization pass, Vite middleware extract + chunk tuning, vite-env.d.ts"
    status: completed
  - id: styles-quality
    content: "Phase E/F: Shared style utilities, ESLint any ban, console/import cleanup, feature barrels"
    status: completed
  - id: validation
    content: "Phase G + gate: a11y/SEO audit, full manual parity checklist, type-check/lint/build/analyze"
    status: completed
isProject: false
---

# Portfolio FE — Comprehensive Refactor Plan

## Constraints (locked)

| Rule | Your choice |
|------|-------------|
| Functional parity | **100%** — no UI, animation timing, API, routing, or state-output changes |
| Delivery | **Single refactor branch** — one cohesive changeset |
| Dead / legacy code | **Keep in repo** — mark `@deprecated`, do not delete `v1`, `MainContent`, `PageLayout`, `Project`, duplicate data files |

## Current state (baseline)

The app is already **feature-sliced** under [`src/features/`](src/features/) with shared UI in [`src/components/`](src/components/). Active portfolio path:

```mermaid
flowchart LR
  index[index.tsx] --> App[app/App.tsx]
  App --> PP[PortfolioPage]
  PP --> Snap[SnapLayout]
  Snap --> Hero[hero]
  Snap --> Work[Work/v2]
  Snap --> Tech[Technology]
  Snap --> Detail[PortfolioDetail]
  Snap --> Footer[Footer/v2]
```

**Strengths:** `strict: true` TS, `@/*` aliases, route-level lazy loading, manual Vite chunks, contact feature is well-factored (`memo`/`useCallback`), ESLint + Prettier + Husky.

**Primary debt (refactor targets):**

| Area | Issue | Key files |
|------|--------|-----------|
| Monoliths | UI + config + behavior mixed | [`JobContent.tsx`](src/features/portfolio/components/Work/v2/JobContent.tsx) (~868L), [`Lanyard.tsx`](src/features/hero/components/Lanyard/Lanyard.tsx) (~891L), [`ContactForm.tsx`](src/features/contact/components/ContactForm/ContactForm.tsx) (~842L) |
| Duplication | Same GitHub fetch in two sections | [`HeroSection.tsx`](src/features/hero/components/HeroSection.tsx), [`GithubMetricsSection.tsx`](src/features/portfolio/components/GithubMetrics/GithubMetricsSection.tsx) |
| Duplication | Parallel page composers | [`PortfolioPage.tsx`](src/features/portfolio/components/PortfolioPage/PortfolioPage.tsx) vs [`MainContent.tsx`](src/features/portfolio/components/MainContent/MainContent.tsx) |
| Architecture | Shared JSX in `src/components/architecture/` but styles in `MathCoArchitecture.css`; DevelUp forks primitives | [`src/components/architecture/`](src/components/architecture/), [`exp-architecture/`](src/features/portfolio/components/Work/v2/exp-architecture/) |
| Hooks | `useModalState` exists but `ContactInfo` reimplements modal logic | [`useModalState.ts`](src/hooks/useModalState.ts), [`ContactInfo.tsx`](src/features/contact/components/ContactInfo/ContactInfo.tsx) |
| Scroll | Global `useReelsScroll` + Work-internal wheel/touch handlers | [`useReelsScroll.ts`](src/hooks/useReelsScroll.ts), [`Work.tsx`](src/features/portfolio/components/Work/v2/Work.tsx) |
| Types | `any` in production (2), many `.jsx` under `allowJs` | `Lanyard.tsx`, `GithubMetricsSection.tsx` |
| DX | Deep re-export shims (`../../../../../../../`) | [`Work/v2/components/architecture/`](src/features/portfolio/components/Work/v2/components/architecture/) |
| Tests | Only 1 hook test | [`useAnimatedCounter.test.tsx`](src/hooks/__tests__/useAnimatedCounter.test.tsx) |

**~102 source files** in `src/`; refactor scope is the full tree connected to features/components/work/v2, not a greenfield rewrite.

---

## Target architecture

```mermaid
flowchart TB
  subgraph app [app layer]
    AppTsx[App.tsx]
    Providers[providers/]
    Router[route config]
  end
  subgraph shared [shared layer]
    Components[components/ui + layout + architecture]
    Hooks[hooks/]
    Lib[lib/ + services/]
    Types[types/]
    Config[config/]
  end
  subgraph features [feature layer]
    Hero[features/hero]
    Portfolio[features/portfolio]
    Contact[features/contact]
    Companies[features/companies]
  end
  AppTsx --> Router
  Router --> features
  features --> shared
  Components --> Types
  Hooks --> Lib
```

**Conventions to enforce (no behavior change):**

- **Smart vs presentational:** containers own data/effects; leaf components receive typed props only.
- **Colocation:** feature-specific logic stays in `features/<name>/`; cross-feature logic moves to `src/hooks`, `src/lib`, or `src/services`.
- **Imports:** `@/features/...` and `@/components/...` only (eliminate deep relatives and shim re-exports).
- **Barrels:** `index.ts` per public feature boundary; avoid exporting internals.
- **Legacy:** `@deprecated` JSDoc + `LEGACY.md` index pointing to active equivalents.

---

## Execution plan (single branch, internal sequence)

Work in this order to minimize merge conflicts and keep the app runnable throughout.

### Phase A — Foundation and standards (no UI changes)

1. **Add architecture docs (DX only)**
   - [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — layer rules, import conventions, active vs legacy paths
   - [`docs/LEGACY.md`](docs/LEGACY.md) — table mapping deprecated → active entrypoints (`Work/v1` → `Work/v2`, `MainContent` → `PortfolioPage`, etc.)
   - `@deprecated` on exports in `v1`, `MainContent`, `PageLayout`, unused data modules

2. **Normalize path aliases and imports**
   - Replace relative cross-feature imports with `@/...` (e.g. align [`MainContent`](src/features/portfolio/components/MainContent/MainContent.tsx) with [`PortfolioPage`](src/features/portfolio/components/PortfolioPage/PortfolioPage.tsx))
   - Remove [`Work/v2/components/architecture/`](src/features/portfolio/components/Work/v2/components/architecture/) shim folder; import directly from `@/components/architecture`

3. **Shared types expansion** — [`src/types/`](src/types/)
   - `api.ts` — generic `ApiResult<T>`, fetch error shapes
   - `work.ts` — `JobConfig`, company theme tokens, metric card props (extracted from JobContent)
   - `contact.ts` — form field types currently cast via `Record<string, ...>`
   - Fix `variants: any` → `Variants` from `framer-motion` in [`GithubMetricsSection.tsx`](src/features/portfolio/components/GithubMetrics/GithubMetricsSection.tsx)
   - Type `Lanyard` physics ref with a narrow interface instead of `useRef<any>()`

4. **Extract shared services** — new [`src/services/`](src/services/)
   - `githubStats.ts` — single `fetchGitHubStats()` used by hero + metrics (preserve identical loading/error/empty UI states)
   - `useGitHubStats.ts` hook in [`src/hooks/`](src/hooks/) wrapping the service (move duplicated `useEffect` blocks out of both sections)

5. **Router extraction** — [`src/app/routes.tsx`](src/app/routes.tsx)
   - Move lazy route definitions out of [`App.tsx`](src/app/App.tsx); App stays shell-only (providers, analytics, easter egg)
   - No route path or redirect changes

6. **Error boundaries** — [`src/components/ErrorBoundary/`](src/components/ErrorBoundary/)
   - Wrap `PortfolioPage` and `Companies` lazy boundaries (fallback = existing `SectionLoader` / current error UX)
   - Do not change error copy or recovery behavior users already see

### Phase B — Component decomposition (largest effort)

#### B1 — Portfolio / Work v2

Split [`JobContent.tsx`](src/features/portfolio/components/Work/v2/JobContent.tsx) without changing rendered output:

```
Work/v2/
├── Work.tsx                    # container (scroll, activeJob, snap integration)
├── JobContent/
│   ├── JobContent.tsx          # thin orchestrator
│   ├── jobConfigs.ts           # static Record<string, JobConfig> data
│   ├── MetricCard.tsx
│   ├── TechStack.tsx
│   └── ArchitecturePanel.tsx   # switch on company → lazy diagram
├── JourneyOrbit.tsx
└── exp-architecture/           # unchanged output; internal cleanup only
```

- **Lazy-load per-company architecture** via `React.lazy` inside `ArchitecturePanel` (same diagrams, smaller initial Work chunk)
- Extract `getCompanyDetails` from [`Work.tsx`](src/features/portfolio/components/Work/v2/Work.tsx) → `companyTheme.ts` (pure functions, typed return)
- **Scroll refactor (high risk):** extract Work wheel/touch logic to `useWorkSectionScroll.ts`; preserve exact thresholds, `preventDefault` conditions, and handoff to `SnapScrollContext` — validate manually on desktop + mobile

#### B2 — Architecture styling decoupling

- Move shared `.arch-*` rules from [`MathCoArchitecture.css`](src/features/portfolio/components/Work/v2/exp-architecture/MathCoArchitecture/MathCoArchitecture.css) → [`src/components/architecture/architecture.css`](src/components/architecture/architecture.css)
- Keep company-specific overrides in per-company CSS files (class names unchanged)
- Migrate [`Architecture*.jsx`](src/components/architecture/) → `.tsx` with typed props (visual output identical)
- **DevelUp fork:** refactor [`DevelUpArchitecture`](src/features/portfolio/components/Work/v2/exp-architecture/DevelUpArchitecture/) to compose shared `ArchitectureCard`/`ArchitectureArrow` where class names can map 1:1; if not, keep local primitives but dedupe duplicated markup blocks inside MathCo embedded/full layouts

#### B3 — Hero / Lanyard

Split [`Lanyard.tsx`](src/features/hero/components/Lanyard/Lanyard.tsx):

- `useLanyardPhysics.ts` — refs, rapier/three setup, cleanup
- `LanyardScene.tsx` — R3F canvas + lights (presentational)
- `Lanyard.tsx` — composition + desktop gate (`>1024px` unchanged)
- Relocate [`hero/card.glb...`](src/features/hero/) → [`src/assets/models/`](src/assets/) with import path update only (same asset bytes)

[`HeroSection.tsx`](src/features/hero/components/HeroSection.tsx): consume `useGitHubStats`; keep 3D lazy boundary as-is.

#### B4 — Contact

Split [`ContactForm.tsx`](src/features/contact/components/ContactForm/ContactForm.tsx):

- `useContactFormState.ts` — field state, validation calls to [`lib/validation.ts`](src/lib/validation.ts)
- `useRichTextEditor.ts` — editor-specific effects (if isolated cleanly)
- Presentational subcomponents already exist (`FormField`, `SubmitButton`) — wire through typed props

Refactor [`ContactInfo.tsx`](src/features/contact/components/ContactInfo/ContactInfo.tsx) to use [`useModalState`](src/hooks/useModalState.ts) **only if** behavior is provably identical (escape, backdrop click, body scroll lock, focus trap). If any divergence, extend `useModalState` to match ContactInfo exactly rather than changing UX.

#### B5 — Companies

- Extract filter/sort logic from [`Companies.tsx`](src/features/companies/components/Companies.tsx) → `useCompaniesFilter.ts`
- Keep 100-row cap logic identical
- Add types for company rows in [`types.ts`](src/features/companies/types.ts)
- Document duplicate [`companies.ts`](src/features/companies/data/companies.ts) vs [`companiesList.ts`](src/features/companies/data/companiesList.ts) in `LEGACY.md` (no deletion)

#### B6 — Shared components

| Component | Action |
|-----------|--------|
| [`SnapLayout`](src/components/layout/SnapLayout/SnapLayout.tsx) | Split context provider vs slide renderer; memoize slide children where safe |
| [`Footer/v2`](src/components/layout/Footer/v2/Footer.tsx) | Extract theme/style helpers; typed `SlideProps` |
| [`ContactButton/v2`](src/components/ui/ContactButton/v2/ContactButton.tsx) | Align modal pattern with contact feature hook |
| [`Technology`](src/features/portfolio/components/Technology/) | Keep `TechnologyBox` memo; extract static skill data reads |

#### B7 — Legacy path harmonization (keep files)

- Extract shared `SECTION_IMPORTS` constant used by both [`PortfolioPage`](src/features/portfolio/components/PortfolioPage/PortfolioPage.tsx) and [`MainContent`](src/features/portfolio/components/MainContent/MainContent.tsx) so lazy import list cannot drift
- Mark `PageLayout` + `Project` as deprecated in docs only

### Phase C — State, hooks, and context

- **AppContext** ([`AppContext.tsx`](src/app/providers/AppContext.tsx)): split into `ThemeContext` + `ViewContext` only if selectors prevent re-renders without changing consumed values; otherwise document and defer
- **SnapScrollContext**: export selector hook `useSnapScrollSelector(fn)` to avoid broad re-renders in Work/Footer (same context values exposed)
- Consolidate modal patterns: `useModalState` + `useAlert` documented as standard for overlays
- Leave unused hooks (`useScrollColor`, `useAnimatedCounter`) in place; add `@deprecated` + note in `LEGACY.md`

### Phase D — Performance and Vite

**React (justified only):**

- `React.memo` on heavy list items already partially done — extend to `JourneyOrbit` nodes / company sidebar items if profiling shows benefit
- Stable `useCallback` for handlers passed to memoized children in Work and Contact
- Route-level splits already exist; add architecture diagram lazy splits (Phase B1)

**Vite** ([`vite.config.mjs`](vite.config.mjs)):

- Extract GitHub dev middleware → [`scripts/dev-github-api.mjs`](scripts/dev-github-api.mjs) (same behavior, cleaner config)
- Add explicit `resolve.alias` mirroring `@/*` for tooling clarity (keep `tsconfigPaths`)
- Tune `manualChunks`: separate `framer-motion`, `octokit` (if ever imported client-side), keep `three` isolated
- `build.target` / `cssCodeSplit` review — only change if bundle analyzer ([`npm run analyze`](package.json)) shows win without load-order risk
- Add `src/vite-env.d.ts` for `import.meta.env` typing

**Dependencies (audit only, no removal per your legacy preference):**

- Document `gsap` / `lenis` as unused in `LEGACY.md`; do not uninstall in this refactor unless you explicitly approve a follow-up (avoids breaking latent/planned usage in [`pending.md`](pending.md))

### Phase E — Styling and Tailwind

- Create [`src/styles/`](src/styles/) for shared tokens re-exported from [`index.css`](src/index.css) (CSS variables unchanged)
- Add [`src/styles/utilities.css`](src/styles/utilities.css) or small Tailwind `@layer components` for repeated combos in `Work.tsx` (`font-serif text-[#F0ECD8]`, etc.) — **copy exact computed styles**
- No redesign; run visual diff checklist per section

### Phase F — Code quality pass

- ESLint: enable `@typescript-eslint/no-explicit-any: error` in CI after fixes; fix import order across touched files
- Remove stray `console.log` in touched files only (grep `src/`)
- Consistent file naming: new files `.tsx`; migrated architecture `.jsx` → `.tsx`
- Add `src/features/index.ts` optional public API barrel (hero, portfolio page export only)

### Phase G — Accessibility and SEO (preserve + harden)

- Audit snap sections for heading order (`h1`/`h2` hierarchy unchanged visually)
- Ensure `Architecture` diagrams keep `aria-hidden` on decorative nodes; interactive elements retain keyboard handlers
- Verify [`index.html`](index.html) meta tags untouched
- Run axe/lighthouse only as validation, not rule changes that alter markup semantics

---

## Validation gate (required before merge)

Automated:

```bash
pnpm type-check
pnpm lint
pnpm test:ci
pnpm build
pnpm analyze   # compare chunk sizes vs baseline
```

Manual parity checklist (same branch sign-off):

| Section | Verify |
|---------|--------|
| `/aditya-rawal` snap scroll | Wheel, touch, keyboard, slide indicators |
| Hero | GitHub stats, 3D lanyard desktop-only, CTA/contact |
| Work v2 | Job carousel, JourneyOrbit, nested scroll, all 4 architecture diagrams |
| Technology | Skill boxes, animations |
| Portfolio detail | Cards, links, motion |
| Footer v2 | Theme sync, contact modal |
| `/companies` | Search/filter, 100-cap, responsiveness |
| Contact | Form validation, rate limit, submit, modal a11y |
| PWA / SW | Prod registration unchanged |
| Dark/light theme | AppContext-driven backgrounds |

Capture baseline screen recordings + Lighthouse scores **before** refactor starts; repeat after for regression comparison.

---

## Risk register

| Risk | Mitigation |
|------|------------|
| Work nested scroll breaks snap | Extract scroll hook with copied constants; test on trackpad + mobile |
| Architecture CSS move shifts layout | Move rules verbatim; per-company CSS load order unchanged |
| `useModalState` adoption changes focus trap | Byte-for-byte behavior comparison or extend hook |
| Lazy architecture flashes loader | Use same `SectionLoader` / skeleton timing as current sync render |
| Single large PR hard to review | Structured commits per phase inside branch; PR description maps to phases A–G |

---

## Deliverables

1. Refactored `src/` with target folder layout and extracted hooks/services
2. `docs/ARCHITECTURE.md` + `docs/LEGACY.md`
3. Improved TypeScript coverage (no production `any`)
4. Vite config cleanup + env typings
5. `@deprecated` markers on legacy paths (files retained)
6. Validation evidence (type-check, lint, build, manual checklist)

**Explicitly out of scope:** feature redesign, UI changes, new animations, deleting legacy code, dependency removal, changes to [`pending.md`](pending.md) roadmap items.
