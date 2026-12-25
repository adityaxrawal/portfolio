# Portfolio FE — Architecture

## Layer structure

```
src/
├── app/           # App shell, routing, global providers
├── components/    # Shared UI, layout, architecture primitives
├── features/      # Feature slices (hero, portfolio, contact, companies)
├── hooks/         # Cross-feature React hooks
├── services/      # API and external data access
├── lib/           # Pure utilities (validation, colors, PWA)
├── types/         # Shared TypeScript types
├── config/        # App constants and endpoints
└── styles/        # Shared CSS tokens and utilities
```

## Import conventions

- Use `@/` path alias for all cross-layer imports.
- Features import shared code from `@/components`, `@/hooks`, `@/services`, `@/types`, `@/config`.
- Do not use deep relative paths across feature boundaries (e.g. `../../../../components`).
- Feature internals use relative imports within the same feature.

## Active vs legacy paths

See [LEGACY.md](./LEGACY.md) for deprecated entrypoints. Legacy files remain for reference; active routes use v2 implementations.

## Component patterns

- **Containers** own data fetching, effects, and state.
- **Presentational** components receive typed props only.
- **Lazy loading** at route and heavy-section boundaries.
- **Error boundaries** wrap lazy route segments.

## State

- `AppContext` — theme and background color (global).
- `SnapScrollContext` — snap-scroll slide index (portfolio layout).
- Local `useState` for feature-specific UI state.
