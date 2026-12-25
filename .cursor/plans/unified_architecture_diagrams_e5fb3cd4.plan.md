---
name: Unified Architecture Diagrams
overview: Replace four bespoke work-experience architecture implementations with a single data-driven component system at `src/components/work-experience/`, matching the Wipro column-header + footer-band visual pattern, with optional icons and a no-scroll fluid layout that scales to fit the JobContent panel.
todos:
  - id: scaffold-kit
    content: Create src/components/work-experience/architecture/ (types, constants, icons, CSS, Column/Node/Footer/Arrow/Diagram components with no-scroll fit)
    status: pending
  - id: data-configs
    content: Add wipro/develup/leadsquared/mathco .architecture.ts configs (from prompt + migrate labels/icons from existing files)
    status: pending
  - id: wire-panel
    content: Refactor ArchitecturePanel + JobContent/CSS to use single ArchitectureDiagram + unified jc-arch-section--detailed
    status: pending
  - id: qa-visual
    content: Manual visual QA all four companies — headers, arrows, footers, no overflow scroll
    status: pending
  - id: delete-legacy
    content: Delete exp-architecture/* and src/components/architecture/; grep for stale imports; run type-check/build
    status: pending
isProject: false
---

# Unified Work Experience Architecture Diagrams

## Goal

One reusable rendering pipeline for **Wipro**, **DevelUp**, **LeadSquared**, and **MathCo**, driven by TypeScript config files. Visual language follows your Wipro spec (accent column headers, white node boxes, inter-column arrows, dashed footer bands). **No x/y scrolling** — diagram must always fit inside `.jc-arch-section`.

## Current state

| Company | Location | Approach |
|---------|----------|----------|
| Wipro | [`exp-architecture/WiproArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/WiproArchitecture/) | Bespoke; fixed 1132×486 board + `ResizeObserver` scale; icons; worker connector SVG lines |
| DevelUp | [`exp-architecture/DevelUpArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/DevelUpArchitecture/) | Local fork of column/card/arrow; `container-type: size` + `clamp()`; CDN sub-card + dashed overlays |
| LeadSquared | [`exp-architecture/LeadSquaredArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/LeadSquaredArchitecture/) | Fully bespoke `ls-*` CSS; inline JSX |
| MathCo | [`exp-architecture/MathCoArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/MathCoArchitecture/) | Uses legacy [`src/components/architecture/`](src/components/architecture/) (MathCo-tinted sections, different from Wipro headers) |

Routing today: [`ArchitecturePanel.tsx`](src/features/portfolio/components/Work/v2/JobContent/ArchitecturePanel.tsx) lazy-loads four separate components. Company keys from [`workExperience.ts`](src/features/portfolio/data/workExperience.ts): `'Wipro'`, `'DevelUp'`, `'Leadsquared'`, `'MathCo'`.

```mermaid
flowchart TB
  JobContent --> ArchitecturePanel
  ArchitecturePanel --> WiproArch[WiproArchitecture]
  ArchitecturePanel --> DevelUpArch[DevelUpArchitecture]
  ArchitecturePanel --> LSArch[LeadSquaredArchitecture]
  ArchitecturePanel --> MathCoArch[MathCoArchitecture]
```

## Target architecture

```mermaid
flowchart TB
  JobContent --> ArchitecturePanel
  ArchitecturePanel --> ArchDiagram[ArchitectureDiagram]
  ArchDiagram --> Col[ArchitectureColumn]
  ArchDiagram --> Arrow[ArchitectureArrow]
  ArchDiagram --> Footer[ArchitectureFooterBand]
  Col --> Node[ArchitectureNode]
  ArchDiagram --> Config[data/*.architecture.ts]
  Node --> Icons[architecture.icons.ts]
```

### New file tree

```
src/components/work-experience/
  architecture/
    ArchitectureDiagram.tsx      # master + fit-to-container scaling
    ArchitectureColumn.tsx
    ArchitectureNode.tsx
    ArchitectureFooterBand.tsx
    ArchitectureArrow.tsx
    architecture.types.ts
    architecture.constants.ts    # design tokens (colors, radii, spacing)
    architecture.icons.ts        # icon key → component registry
    architecture.css
    index.ts
  data/
    wipro.architecture.ts
    develup.architecture.ts
    leadsquared.architecture.ts
    mathco.architecture.ts
```

Types match your spec, extended slightly for icons and fit behavior:

```typescript
// architecture.types.ts (additions to your spec)
export interface ArchitectureNode {
  id: string;
  label: string;
  subLabel?: string;
  icon?: ArchitectureIconKey; // keyof registry
}

export interface ArchitectureDiagramConfig {
  company: string;
  columns: ArchitectureColumn[];
  footerBands?: ArchitectureFooterBand[];
  showArrows?: boolean; // default true
}
```

Configs: use the four `.architecture.ts` payloads from your prompt (column titles, accent hex values, nodes, footer bands). Source copy from existing data where helpful:
- Wipro: [`architectureData.ts`](src/features/portfolio/components/Work/v2/exp-architecture/WiproArchitecture/architectureData.ts) → split labels/subLabels (e.g. `MongoDB` + `(Primary)`)
- DevelUp: [`develUpConfig.ts`](src/features/portfolio/components/Work/v2/exp-architecture/DevelUpArchitecture/develUpConfig.ts) → map cards to nodes; **drop** CDN sub-card and dashed connector overlays (not in your target topology)
- LeadSquared / MathCo: extract from inline JSX in current TSX files

---

## Component implementation

### 1. Shared CSS ([`architecture.css`](src/components/work-experience/architecture/architecture.css))

Implement tokens from your spec in [`architecture.constants.ts`](src/components/work-experience/architecture/architecture.constants.ts) and CSS classes:

- `.arch-diagram-wrapper` — white bg, `#e5e7eb` border, `10px` radius, `overflow: hidden` (not `overflow-x: auto`)
- `.arch-columns-row` — `display: flex`, `min-width: 0`, `flex: 1`
- `.arch-column` — `flex: 1`, `min-width: 0` (equal columns unless `width` override)
- Header/body/node/footer/arrow classes per your sections 4–8

**Responsive fit (no scroll):** combine two techniques already proven in this repo:

1. **Container queries + `clamp()`** (from DevelUp): set `container-type: size` on `.arch-diagram-wrapper`; scale font sizes, padding, gaps, and `min-width` on columns via `cqw`/`cqh`.
2. **Uniform scale fallback** (from Wipro): inner `.arch-diagram-board` with intrinsic layout; `ResizeObserver` in `ArchitectureDiagram` computes `scale = min(availW/contentW, availH/contentH, 1)` and applies `transform: scale(scale)` with `transform-origin: center` — same pattern as [`WiproArchitecture.tsx`](src/features/portfolio/components/Work/v2/exp-architecture/WiproArchitecture/WiproArchitecture.tsx) lines 100–127, but shared for all companies.

Outer shell: `width/height: 100%`, `overflow: hidden`, flex-centered — mirrors `.du-architecture` and `.wipro-architecture__viewport`.

### 2. `ArchitectureNode` + icon registry

- [`architecture.icons.ts`](src/components/work-experience/architecture/architecture.icons.ts): map `ArchitectureIconKey` strings to Lucide (primary) and/or react-icons (for Wipro parity: `SiAngular`, `SiMongodb`, etc.)
- Render 14–16px icon above label when `node.icon` is set; accent color from column
- Text-only nodes when `icon` omitted

### 3. `ArchitectureDiagram`

```tsx
// Pseudocode — actual impl in ArchitectureDiagram.tsx
const ARCHITECTURE_BY_COMPANY: Record<string, ArchitectureDiagramConfig> = {
  Wipro: wiproArchitecture,
  DevelUp: develupArchitecture,
  Leadsquared: leadsquaredArchitecture,
  MathCo: mathcoArchitecture,
};
```

Props: `{ config: ArchitectureDiagramConfig }` (panel passes config by `companyName`).

### 4. Column header styling

Inline styles per your spec: `hexToRgba(accent, 0.12)` header bg, `1px solid accent` header border, `#fafafa` body, accent top border on body. Header text: uppercase, semibold, ~10–12px via clamp.

---

## Integration changes

### [`ArchitecturePanel.tsx`](src/features/portfolio/components/Work/v2/JobContent/ArchitecturePanel.tsx)

Replace four lazy company imports with one:

```tsx
const ArchitectureDiagram = lazy(() =>
  import('@/components/work-experience/architecture/ArchitectureDiagram').then(
    (m) => ({ default: m.ArchitectureDiagram }),
  ),
);

const CONFIGS: Record<string, ArchitectureDiagramConfig> = { /* four configs */ };

export function ArchitecturePanel({ companyName }: ArchitecturePanelProps) {
  const config = CONFIGS[companyName];
  if (!config) return null;
  return (
    <Suspense fallback={<SectionLoader />}>
      <ArchitectureDiagram config={config} />
    </Suspense>
  );
}
```

Remove `embedded` prop — sizing handled inside unified component.

### [`JobContent.tsx`](src/features/portfolio/components/Work/v2/JobContent/JobContent.tsx)

- Apply `jc-arch-section--detailed` to **all four** detailed companies (not only Wipro) so the diagram gets full panel height and zero extra padding
- Optionally show/hide “SYSTEM ARCHITECTURE” header consistently (recommend: hide for all four, matching current Wipro behavior)

### [`JobContent.css`](src/features/portfolio/components/Work/v2/JobContent.css)

- Add generic rule: `.jc-arch-section--detailed .arch-diagram-wrapper { flex: 1; min-height: 0; }`
- Remove DevelUp-specific `:has(.du-architecture)` rules after migration

---

## Known visual simplifications (accepted)

| Removed from current UI | Reason |
|-------------------------|--------|
| Wipro worker connector lines | Replaced by footer band only (per spec) |
| Wipro fixed board absolute positioning | Replaced by fluid flex + scale-to-fit |
| DevelUp CDN card + dashed topology lines | Not in provided `develupArchitecture` config |
| DevelUp bidirectional arrows | Spec uses uniform forward arrows |
| MathCo standalone page layout / bus overlays | JobContent only uses embedded panel |
| LeadSquared standalone header | Panel-only rendering |

Icons preserved via registry where configs include `icon` keys (your choice).

---

## Deletion / cleanup scope

**Delete entire folders** after parity verification:

- [`exp-architecture/WiproArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/WiproArchitecture/)
- [`exp-architecture/DevelUpArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/DevelUpArchitecture/)
- [`exp-architecture/LeadSquaredArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/LeadSquaredArchitecture/)
- [`exp-architecture/MathCoArchitecture/`](src/features/portfolio/components/Work/v2/exp-architecture/MathCoArchitecture/)

**Delete legacy shared kit** (no remaining consumers):

- [`src/components/architecture/`](src/components/architecture/) — entire directory (`ArchitectureContainer`, `ArchitectureConnector` are already unused)

Grep for stale imports (`@/components/architecture`, `exp-architecture`) before final delete.

---

## Verification checklist

Manual pass in Work v2 for each company:

- [ ] Accent header band per column (12% opacity fill + accent border/text)
- [ ] White node boxes, optional icons, subLabels in accent color
- [ ] Forward arrows between columns, vertically aligned with column body
- [ ] Footer band(s): dashed border, `#f8fafc` bg, horizontal node row
- [ ] Outer diagram border `1px #e5e7eb`, `10px` radius
- [ ] **No horizontal or vertical scrollbar** inside arch panel at common viewport sizes
- [ ] Diagram scales down when panel is narrow (text remains readable)
- [ ] `npm run type-check` / `npm run build` clean

---

## Implementation order

1. Scaffold `work-experience/architecture` components + CSS + types + constants + icon registry
2. Add four data config files (from your prompt + migrated labels/icons)
3. Implement `ArchitectureDiagram` with container clamp + ResizeObserver scale
4. Rewire `ArchitecturePanel` + `JobContent` / CSS
5. Visual QA all four companies in browser
6. Delete `exp-architecture/*` and `src/components/architecture/`
7. Grep cleanup + build
