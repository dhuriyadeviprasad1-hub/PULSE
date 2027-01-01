# PULSE

**The world never stops.**

PULSE is a global awareness and event-exploration web application in
development. Its goal is to help people explore selected, verifiable events
around Earth through an interactive globe, event layers and feed, event
details, timelines, and links to original sources.

Planned areas include earthquakes, natural hazards, selected weather
conditions, geolocated news and reported events, spaceflight launches, and,
where reliable public data is available, internet measurement indicators.
These are project goals, not live integrations. The current application uses
deterministic local fixtures with an interactive globe, category layers, an
accessible, searchable and sortable event ledger, an anchored overlap chooser,
and tiered event details. No live data providers are publicly displayed.
PULSE is not an emergency warning authority or a guaranteed
real-time surveillance system.

## Project status

The Phase 0 foundation and P1-03 neutral globe are verified. P1-04 fixture
exploration is implemented but remains unverified pending a physical-phone
tap test. Broader browser and hardware QA remains outstanding.
GQ-02's desktop information experience is verified against implementation
criteria; owner visual acceptance remains pending.

The authoritative product and engineering requirements are in the
[PULSE master specification](./PULSE_MASTER_SPEC.md). Read it before making
project changes.

AI coding agents must also follow the
[agent operating contract](./AGENTS.md). Before starting work, review the
[task tracker](./docs/TASKS.md) and [detailed progress record](./docs/PROGRESS.md).

## Technology

- React 19.3.1
- TypeScript 6.0.3
- Vite 8.4.6
- npm 11.19.0
- Vitest and React Testing Library
- ESLint with typescript-eslint

Dependencies are pinned in `package.json` and `package-lock.json`. The
TypeScript version is held at 6.0.3 because the current typescript-eslint
peer range does not yet include TypeScript 7.

## Prerequisites

- Node.js 24.15.0 or newer within Node 24 LTS, or Node 26.0.0 or newer.
- npm 11.0.0 or newer.

## Installation and development

```sh
npm ci
npm run dev
```

Vite prints the local development URL when the server starts.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check and create the production build. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run strict TypeScript checking. |
| `npm test` | Run the automated tests once. |

The tests cover fixture states, marker hit testing and gesture suppression,
search and category-aware sorting, anchored chooser interaction, selection
synchronization, details/source provenance, context-loss fallback, and
picking with refreshed projections. Tests do not call live public APIs.

## Project documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Data sources](./docs/DATA_SOURCES.md)
- [Design system](./docs/DESIGN_SYSTEM.md)
- [Development status](./docs/DEVELOPMENT_STATUS.md)
- [Task tracker](./docs/TASKS.md)
- [Detailed progress](./docs/PROGRESS.md)
- [AI agent operating contract](./AGENTS.md)
- [Decision log](./docs/DECISIONS.md)
- [Testing](./docs/TESTING.md)
- [Changelog](./CHANGELOG.md)
