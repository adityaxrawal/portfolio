# Responsive Audit — Layout Critique & Decisions

> Generated: 2026-09-30 | Phase 2.5: Layout Critique & Optimization

---

## 1. Design Principles & Layout Language

To maintain the standard of "ships on a professional agency site":
1. **Visual Identity is Fixed**: Retain brand colors (editorial beige `#F3F0EB`, dark `#1C1C1B`, emerald accents, jetbrains mono / alegreya serif typography), copy, imagery, and interactive motion language.
2. **Viewport-Adaptive Composition**: Re-compose arrangement, proportions, alignment, and ordering for each screen category rather than merely shrinking desktop elements.
3. **Cross-Frame Cohesion**: All 5 slides at any given breakpoint must share the exact same horizontal gutters (`var(--container-gutter)`), container max-width (`1400px` standard, `1920px` ultrawide), header clearance (`var(--header-height)`), and vertical padding.
4. **Zero Slide Bleed**: Because `SnapLayout` uses `translateY(-${index * 100}dvh)`, every slide container must have `overflow: hidden; height: 100%;` with internal scrolling delegated to designated sub-panels when needed.

---

## 2. Viewport Tier Layout Specifications

### Tier 1: Ultra-Compact Mobile (< 360px: Galaxy Fold folded 280px, iPhone SE 320px)

- **Header**:
  - Email button: Compact display (`Email` or truncated `ar.adityarawal...` with icon) so it doesn't collide with the hamburger button.
  - Nav padding: `0.75rem`.
- **Hero**:
  - Heading: Fluid font `clamp(1.75rem, 8vw, 2.25rem)` to prevent awkward word wrapping of "software" and "people".
  - Lanyard ID Badge: Keep in retracted state initially with a clean top pull tab; when dropped, scale to `0.8` so it doesn't overpower the screen.
  - Tech Stack tags: Flex-wrap with tight 4px gap and 10px font size.
  - Stats box: Hide System Status and OSS Snapshot (already done), keep Tech Stack compact.
  - Scroll indicator: Compact 40px height with 28px circle.
- **Work Experience**:
  - Single active card view with clean swipe/tap controls.
  - JobContent: 1-column layout; Architecture diagram hidden in favor of crisp text summary and technology badges.
- **Projects**:
  - Featured Cards: 1-column stacked or horizontal swipe card (`width: 90vw; scroll-snap-align: start`), replacing the squished 2-column grid. Each card displays full title, description, status badge, and tech tags clearly.
- **Skills**:
  - Category Grid: 1-column stacked or 2-column compact with clean typography, preventing text truncation.
  - Bottom row: Horizontal scrolling chip strip.
- **Footer**:
  - Headline: `clamp(2rem, 9vw, 2.75rem)`.
  - CTA Button: Full width, height `48px`.
  - Service Cards: 2x2 grid with compact padding (`8px 10px`).
  - Bottom bar: Clean horizontal layout with safe-area inset padding at bottom.

---

### Tier 2: Standard Mobile (360px – 480px: iPhone 12/13/14, Pixel 7, iPhone 15 Pro Max)

- **Header**:
  - Full email address + hamburger button with 1rem gutter.
- **Hero**:
  - Heading: `clamp(2.2rem, 9vw, 2.85rem)`, line-height `1.02`.
  - Timeline items: 3 bullets with clean 12px monospace text.
  - CTA button: Full width or left-aligned with `scale(0.9)`.
  - Lanyard canvas: Positioned center, scale `0.9` when dropped.
- **Work Experience**:
  - Header: Role title, company name, live status badge.
  - Tabs: Highlights, Architecture, Impact, Tech pills.
  - Inner scroll: smooth scroll delegation.
- **Projects**:
  - Featured row: Clean 1-card wide carousel or 2-column grid when width >= 430px.
  - Status panel & metrics: Accessible without layout breakage.
- **Skills**:
  - Category grid: 2x2 layout, padding `0.5rem`, icons `18px`, label `11px`.
  - Cloud / tools chips: 2-column grid with 12px icons.
- **Footer**:
  - Headline + Subtitle + CTA button.
  - Service capability cards: 2x2 grid.
  - Bottom bar: Copyright left, social links right.

---

### Tier 3: Phablets & Small Tablets (481px – 767px)

- **Layout Structure**:
  - Gutter: `1.25rem` (20px).
  - Heading scale: `clamp(2.5rem, 6vw, 3.25rem)`.
  - Projects: 2-column featured cards grid with room for sparklines and meta items.
  - Skills: 2x2 category grid with full item labels.

---

### Tier 4: Tablets Portrait (768px – 1023px: iPad Mini, iPad Air, Surface Pro)

- **Header**:
  - Display email + separator + availability status + desktop social links or hamburger if < 820px.
- **Hero**:
  - 2-column layout: Left headline (55%), Right stats container (40%).
  - Lanyard ID badge: Centered in canvas, scale `0.85`, physics active.
  - Both System Status and Tech Stack visible.
- **Work Experience**:
  - Sidebar (Mission Control) active on tablets >= 768px: compact list of roles (28% width).
  - Content area (70% width): full JobContent with tabs.
- **Projects**:
  - 3-column layout restored: Left filter sidebar (22%), Center featured systems + table (52%), Right metrics panel (26%).
  - Do NOT hide the table or filter section on 768px-900px!
- **Skills**:
  - 4-column category grid or 2x2 with Approach flow steps visible.
  - Right sidebar: Core Strengths visible.
- **Footer**:
  - World Map visible on right (50%), Hero contact on left (50%).
  - Service cards: 3-column or 5-column grid.

---

### Tier 5: Tablets Landscape & Small Laptops (1024px – 1366px)

- **Layout Structure**:
  - Gutter: `2rem` (32px).
  - Hero: Full horizontal layout. Fix `.image-container` right overflow (`width: calc(100% - 5%)` or `left: 0`).
  - Journey Orbit: Visible at bottom of Work Experience.
  - Projects: Full 3-column editorial layout.
  - Skills: Full 2-column layout with Approach Flow and Core Strengths.
  - Footer: Full World Map + 5 service cards + full 4-block bottom bar.

---

### Tier 6: Desktop & Ultrawide (1440px – 3840px / 4K)

- **Layout Structure**:
  - Container max-width: `1400px` for standard desktop, centered on 1920px+ with `margin-inline: auto`.
  - Spacing: generous editorial breathing room (`2.5rem` to `4rem` gutters).
  - Typography: Crisp Alegreya serif titles (`3.5rem` to `4.5rem`).
  - Lanyard canvas: Centered physics lanyard with full shadow and lighting.
  - Zoom tolerance: Fluid clamp sizing ensures 80% to 200% browser zoom renders with zero horizontal scroll.

---

### Tier 7: Short Landscape Screens (Height < 500px, e.g. Phone Landscape)

- **Layout Strategy**:
  - Header height: `2.5rem` (40px).
  - Slide padding: `padding-top: 2.75rem`.
  - Hero: Horizontal arrangement; hide 3D canvas and secondary stat boxes; headline and CTA fit within 320px vertical space.
  - Work: Content panel fills height with `overflow-y: auto`.
  - Projects: Horizontal scroll featured row with compact cards (`height: 220px`).
  - Skills: Scrollable skills outer card.
  - Footer: Compact single-row contact with CTA.
