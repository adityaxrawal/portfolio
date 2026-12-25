# Legacy & Deprecated Paths

These paths are retained for reference. Do not delete without explicit approval.

| Deprecated | Active replacement | Notes |
|------------|-------------------|-------|
| `features/portfolio/components/Work/v1/` | `Work/v2/` | Scroll-pinned legacy layout |
| `components/layout/Footer/v1/` | `Footer/v2/` | Used by `PortfolioPage` |
| `components/ui/ContactButton/v1/` | `ContactButton/v2/` | Hero CTA |
| `features/portfolio/components/MainContent/` | `PortfolioPage` + `SnapLayout` | Non-snap scroll layout |
| `components/layout/Header/PageLayout/` | `PortfolioPage` | Wraps `MainContent`; unreferenced |
| `features/portfolio/components/Project/` | N/A | Commented out in `MainContent` |
| `features/companies/data/companies.ts` | `companiesList.ts` | Duplicate dataset |
| `features/companies/data/hrList.ts` | N/A | Exported, unused |
| `hooks/useAnimatedCounter` | Inline counters | Only used in tests |
| `Work/v2/components/architecture/` shims | `@/components/architecture` | Re-export shims removed |

## Unused dependencies (documented, not removed)

| Package | Status |
|---------|--------|
| `gsap`, `@gsap/react` | Not imported in `src/` |
| `lenis` | Not imported in `src/` |

Planned usage may exist in `pending.md`.
