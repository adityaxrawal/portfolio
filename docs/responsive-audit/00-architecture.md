# Responsive Audit — Architecture Summary & Discovery

> Generated: 2026-09-30 | Phase 0 Discovery

---

## 1. Styling Approach & Technology Stack

| Layer | Implementation | Details & Conventions |
|---|---|---|
| **Global Design Tokens** | CSS Custom Properties in `src/assets/styles/globals.css` + `src/styles/tokens.ts` | Two parallel definitions. CSS variables are the actual runtime source of truth. |
| **Component Styles** | Co-located plain CSS files (`Component.css`) | No CSS Modules, no styled-components. Standard CSS classes scoped by component prefix (e.g. `.proj-v2-`, `.tech-v2-`, `.work-v2-`). |
| **Utility Layer** | `@import 'tailwindcss';` (Tailwind v4) in `globals.css` | Used sparingly via `@theme` mapping tokens to utility classes. Primary styling is Vanilla CSS. |
| **Typography Scale** | Defined in `src/app/App.css` and `globals.css` | Base font sizes defined with rems (`--font-size-hero-heading: 4.5rem`, `--font-size-heading: 2.5rem`), with ad-hoc `calc()` multipliers in individual component media queries. |
| **Spacing System** | Fluid `clamp()` tokens in `src/app/App.css` (`--spacing-xs` to `--spacing-xl`) | Tokens exist in `App.css`, but many component CSS files use hardcoded rem/px/vh values instead of utilizing the tokens. |
| **Layout Caps** | `--max-content-width: 1200px;` and `--max-text-width: 75ch;` | Defined in `App.css`. |

---

## 2. Breakpoint Inventory & Fragmentation Analysis

Across the repository, media queries are currently scattered with conflicting thresholds, off-by-one gaps, and mismatched breakpoints:

| Breakpoint / Media Query | Files Using It | Usage / Conflict |
|---|---|---|
| `max-width: 360px` | `src/features/contact/components/Styles/responsive.css` | Extra small phone override |
| `max-width: 480px` | `ContactForm.css`, `ModalContainer.css`, `responsive.css`, `Footer.css` | Mobile compact breakpoint |
| `max-width: 600px` | `EasterEgg.css`, `PortfolioDetail.css`, `GithubMetrics.css` | Legacy mobile cutoff |
| `max-width: 640px` | `Header.css`, `SnapLayout.css`, `responsive.css` | Mobile nav collapse / hide snap dots |
| `max-width: 767px` / `767.98px` | `HeroSection.css`, `Footer.css` | Mobile cutoff (off-by-one with 768px) |
| `max-width: 768px` | `Work.css`, `JobContent.css`, `Companies.css`, `GridCursor.css`, `Technology.css`, `responsive.css` | Mobile cutoff |
| `min-width: 768px` | `Footer.css`, `utilities.css`, `responsive.css` | Tablet start |
| `min-width: 768px and max-width: 1024px` | `HeroSection.css`, `Footer.css` | Tablet range |
| `min-width: 769px and max-width: 1200px` | `Work.css` (sidebar) | Off-by-one with 768px |
| `max-width: 900px` | `Project.css` | Tablet/mobile switch — hides 6 major sub-panels! |
| `max-width: 992px` | `JobContent.css` | Intermediate desktop/tablet step |
| `max-width: 1024px` | `LanyardScene.tsx` (JS), `Lanyard.css`, `Work.css`, `Header.css`, `Technology.css` | Tablet/desktop boundary |
| `min-width: 1025px and max-height: 800px` | `HeroSection.css` | Short desktop |
| `max-width: 1100px` | `Project.css` | Compact desktop |
| `max-width: 1200px` | `JobContent.css`, `responsive.css` | Small laptop |
| `max-width: 1280px` | `Footer.css` | Large desktop breakpoint |
| `min-width: 1920px` | `App.css` | Ultrawide centering |
| `max-height: 500px and landscape` | `HeroSection.css`, `App.css` | Short mobile landscape |
| `max-height: 600px` | `HeroSection.css`, `responsive.css` | Short portrait |

### Critical Inconsistencies & Defect Candidates:
1. **Off-by-One Gap at 767px vs 768px vs 769px**: `HeroSection.css` uses `max-width: 767.98px`, `Work.css` uses `max-width: 768px` and `min-width: 769px`. At exactly 768px or 768.5px, conflicting or missing rules apply.
2. **Project.css vs Technology.css Tablet Threshold**: `Technology.css` switches layout at `1024px` and `768px`, whereas `Project.css` switches at `1100px` and `900px`. At 900px, `Project.css` abruptly collapses to a single column and hides almost all content (`.proj-filter-section`, `.proj-table-section`, `.proj-impact-section`, etc.), whereas other sections treat 900px as tablet.
3. **JS vs CSS Breakpoint Sync**: `LanyardScene.tsx` listens to `window.innerWidth <= 1024` in React state to toggle mobile lanyard drop behavior, which matches `Lanyard.css`, but other components use 768px or 900px as mobile.
4. **`!important` Usage**: 
   - `globals.css`: `prefers-reduced-motion` uses `!important` on animation durations (acceptable for a11y reset).
   - `globals.css`: print stylesheet uses `!important`.
   - `Work.css`: `.work-v2-sidebar, .journey-orbit-wrapper { display: none !important; }` and `.dark .work-v2-section { background-color: transparent !important; }`.
   - `Technology.css`: `.tech-v2-header-right { display: none !important; }` and `.tech-v2-category-dot { background-color: transparent !important; }`.
   - `Footer.css`: `.footer-services-grid { display: none !important; }` on tablet, but `display: grid !important;` on mobile.

---

## 3. Component Tree & Routing

```
App (Router)
  ├── GridBackground (fixed, z: -1)
  ├── AppUpdatePrompt
  ├── ErrorBoundary
  │    ├── Routes
  │    │    ├── Route path="*" -> PortfolioPage (lazy)
  │    │    │    └── SnapLayout (fullscreen JS snap-scroll)
  │    │    │         ├── GridCursor (architectural custom cursor, hidden on touch/mobile)
  │    │    │         ├── SlideTransition (wipe overlay on slide transition)
  │    │    │         ├── ScrollProgress (fixed top 2px progress bar)
  │    │    │         ├── Header (fixed top nav, height: 6dvh, min-height: 3rem)
  │    │    │         ├── SnapSlide[0]: HeroSection
  │    │    │         │    ├── Headline (pre-title, greeting, title with SVG underline, timeline, CTA)
  │    │    │         │    ├── ImageContainer -> Lanyard (R3F Canvas + Rapier physics ID badge)
  │    │    │         │    ├── StatsContainer (System Status, Tech Stack, Impact Snapshot)
  │    │    │         │    └── HeroSectionScrollContainer (bottom bar: "Scroll to explore")
  │    │    │         ├── SnapSlide[1]: Work/v2
  │    │    │         │    ├── MobileHeader (mobile only)
  │    │    │         │    ├── Sidebar (desktop/tablet: WorkHeader + MissionControl list)
  │    │    │         │    ├── Content (JobContent with tabs: Highlights, Architecture, Impact, Tech)
  │    │    │         │    └── JourneyOrbit (bottom timeline strip, hidden <= 1024px)
  │    │    │         ├── SnapSlide[2]: Project/v2
  │    │    │         │    ├── Sidebar (ProjectHeader + FilterTabs + StatusPanel + QuoteBox)
  │    │    │         │    ├── Center (FeaturedSystems row + AllSystemsTable + GitHubCTA)
  │    │    │         │    └── RightPanel (ImpactMetrics + TechCloud + FocusAreas + RecentCommits)
  │    │    │         ├── SnapSlide[3]: Technology/v2
  │    │    │         │    ├── Main (TechHeader + ApproachSteps + TechnicalSkillsGrid 4-col + BottomCloud)
  │    │    │         │    └── Right (CoreStrengths list)
  │    │    │         └── SnapSlide[4]: Footer/v3
  │    │    │              ├── HeroContainer (Headline + CTA + WorldMap interactive D3 projection)
  │    │    │              ├── ServicesGrid (5 capability cards or 2x2 on mobile)
  │    │    │              └── BottomBar (Copyright, Built With tech icons, Network links, Deployment status)
  │    │    └── Route path="/companies" -> CompaniesTable (lazy, career portal directory)
  │    └── Loader (fullscreen initial boot screen)
```

---

## 4. Scroll System & Snap Mechanics

- **Mechanism**: `useReelsScroll.ts` custom hook controlling `transform: translateY(-${activeIndex * 100}dvh)`.
- **Unit**: Correctly utilizes `dvh` for slide height and transform translation.
- **Inner Scroll Delegation**: `findScrollableParent()` checks if a nested container has `overflowY: auto|scroll` and can scroll further. When scrolled to the boundary (within 2px of top or bottom), the wheel/touch event triggers a slide transition.
- **Momentum Bleed Guard**: 1000ms cooldown after snapping prevents residual momentum from triggering accidental jumps or premature inner scrolling.
- **Short Screen Vulnerability**: If content within a slide is taller than `100dvh` but the container is not explicitly marked with `overflow-y: auto`, content becomes trapped and unreachable on short viewports (such as landscape mobile phones, e.g. 844x390, 852x393).

---

## 5. R3F Canvas & Physics Lanyard Setup

| Parameter | Value | Assessment |
|---|---|---|
| **Canvas DPR** | `[1, isMobile ? 1.5 : 2]` | Correctly capped to save GPU on mobile |
| **Physics Gravity** | `[0, -40, 0]` | Physics simulation parameters |
| **Physics Timestep** | `isMobile ? 1/30 : 1/60` | Lowers physics tick rate on mobile to save CPU/battery |
| **Position / FOV** | `position={[0, 0, 20]}`, `fov=20` | Narrow telephoto FOV keeps ID card in center |
| **Mobile Interaction** | Pull tab at top (`left: 60%`), drop-down sheet, "Snap up" dismiss button | Dismissible overlay on screens <= 1024px |
| **Touch Scroll Interference** | `pointer-events: none` on container when retracted; `auto` only when dropped | Prevents lanyard from blocking finger swipes |

---

## 6. Audit of Fixed Units, 100vh, and Magic Numbers

1. **`100vh` vs `100dvh`**:
   - `Lanyard.css`: Line 3 has `height: 100vh; height: 100dvh;`.
   - `Companies.css`: Line 2 has `min-height: 100vh; min-height: 100dvh;`.
   - `HeroSection.css`: Line 479 has `height: 10vh; height: 10dvh;`, line 813 has `height: 12vh; height: 12dvh;`.
   - `Header.css`: Line 10 has `height: 6vh; height: 6dvh;`.
   - `SnapSlide.tsx`: Line 25 has `paddingTop: 'max(3rem, 6dvh)'`.
2. **Fixed `px` Heights & Magic Numbers**:
   - `Footer.css`: `.world-map-wrapper { height: 380px; }`, `.service-card { height: 130px; }`.
   - `Footer.css`: `.system-status-card { height: 130px; }`.
   - `JobContent.css`: Multiple fixed `max-height: 520px`, `height: 280px` magic numbers.
   - `HeroSection.css`: `.image-container { top: -7%; left: 5%; }` magic percentage positioning.
3. **`100vw` Causes**:
   - `Lanyard.css`: Line 36 `.lanyard-wrapper { width: 100vw; }` on <= 1024px can cause horizontal scroll if vertical scrollbar is present.
   - `App.css`: Line 65 `.grid-background { max-width: 100vw; }`.

---

## 7. Consolidation Strategy (Phase 3 Preparation)

1. **Unified Breakpoint Scale**:
   - `xs`: `320px` to `479px` (Folded phones & small mobile)
   - `sm`: `480px` to `639px` (Large mobile phones)
   - `md`: `640px` to `767px` (Phablets & compact handhelds)
   - `lg`: `768px` to `1023px` (Tablets portrait & short landscape)
   - `xl`: `1024px` to `1279px` (Tablets landscape & small laptops)
   - `2xl`: `1280px` to `1535px` (Standard desktop & laptops)
   - `3xl`: `1536px` to `1919px` (High-res desktop)
   - `4xl`: `>= 1920px` (Ultrawide & 4K monitors)
2. **Shared Spacing & Typography Tokens**:
   - Replace arbitrary `calc()` font sizes with unified `clamp()` scales.
   - Replace scattered horizontal paddings with shared container gutter tokens.
