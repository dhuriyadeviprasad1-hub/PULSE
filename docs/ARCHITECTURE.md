# Architecture

The [master specification](../PULSE_MASTER_SPEC.md) is authoritative for
product intent and constraints. This document separates the current
implementation from future architecture.

## Current status

The Phase 0 foundation uses React, TypeScript, and Vite. The application is a
client-rendered shell with no router, server, provider, globe, or persistent
state.

## Project structure

```text
index.html
eslint.config.mjs
package.json
package-lock.json
tsconfig.json
vite.config.ts
src/
  app/
    App.tsx
    App.test.tsx
  main.tsx
  styles/
    global.css
  test/
    setup.ts
```

## Entry points and boundaries

- `index.html` provides document metadata and the React mount element.
- `src/main.tsx` loads global styling and mounts the app in React Strict Mode.
- `src/app/App.tsx` renders the basic identity and honest development status;
  it contains no event data or product feature behavior.
- `src/styles/global.css` defines the initial dark-first tokens, responsive
  shell styling, focus outline, and reduced-motion handling.
- `src/app/App.test.tsx` tests behavior visible in the rendered shell.
- `src/test/setup.ts` registers jest-dom matchers and test cleanup.
- `vite.config.ts` configures the React plugin and Vitest's jsdom environment.
- `tsconfig.json` enables strict, no-emit TypeScript checking for app and Vite
  configuration files.
- `eslint.config.mjs` uses ESLint's flat config with JavaScript and
  TypeScript recommended rules.
- No environment variables are required by the current application or
  configuration. Add an environment example only when a legitimate variable
  is introduced; never expose secrets in client-side Vite variables.

Tests are co-located with the app they cover; shared test setup lives under
`src/test`. No unused feature folders, services, or domain types have been
scaffolded.

## Implemented tooling

- `npm run dev`: Vite development server.
- `npm run build`: strict TypeScript check followed by Vite production build.
- `npm run preview`: local production-build preview.
- `npm run lint`: ESLint.
- `npm run typecheck`: strict TypeScript check.
- `npm test`: one-shot Vitest run using jsdom and React Testing Library.

## Decisions and future considerations

- Use the Vite client-rendered setup from the master specification; do not add
  a server or routing until a product need justifies it.
- Keep React state local until the shell needs shared state.
- Add provider adapters, validation, normalization, caching, and domain types
  only when a data integration is approved and in scope.
- Globe rendering remains unimplemented. The owner has provisionally
  approved the Phase 1 library baseline and the initial no-external-asset
  choice, provisionally approved the marker method for desktop evaluation,
  and approved desktop-first development. Mobile usability remains a release
  requirement; implementation remains unauthorized pending separate owner
  approval.
- See [DECISIONS.md](./DECISIONS.md) for stack compatibility evidence and
  alternatives.

## Phase 1 globe architecture — approved research baseline, provisional marker method

This is an approved research direction, not implemented code or approval to
begin implementation. The candidate comparison, zero-cost analysis, bounded
performance evidence, and explicit approval boundaries are recorded in
[ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).

- **Rendering boundary:** One React-owned `GlobeView` contains a
  `react-globe.gl` instance. Keep the renderer mounted across selection and
  filter changes; update marker/layer props instead of recreating WebGL.
  Observe the container size and pass its dimensions to the globe.
- **Lifecycle:** The React wrapper uses `react-kapsule`; its unmount cleanup
  invokes Globe.GL's destructor, which pauses animation and disposes its
  layers, controls, and renderer. Keep one instance per mounted viewport.
  Pause rendering while the document is hidden; do not auto-rotate.
- **Data boundary:** Keep `PulseEvent`, filters, selected ID, and timeline
  state in React/application code. Derive `GlobeMarker` view records only
  from events with validated WGS84 coordinates (latitude −90..90,
  longitude −180..180). Pass longitude and latitude as named fields; never
  invent a centroid for coordinate-less events. Resolve a clicked marker
  record to its stable event ID before updating application selection state.
- **Markers, selection, and camera:** The owner provisionally approved
  Globe.GL with `react-globe.gl` as the library baseline and provisionally
  approved particles with custom screen-space picking as the marker method.
  Desktop-first development is approved; mobile usability remains a release
  requirement. Keep the picker replaceable inside `GlobeView`; it reports a
  selected stable event ID, while application state remains authoritative for
  selection. On pointer release, the picker considers visible candidates
  within its CSS-pixel radius, excludes far-side markers, suppresses selection
  after drags/cancelled gestures, and presents an explicit chooser for
  ambiguous candidates, including exact overlaps. Never choose arbitrarily
  among indistinguishable events. Keep category markers a fixed size so size
  does not imply severity. Avoid thousands of unmerged point cylinders: the
  disposable 5,000-event test produced 5,002 draw calls. Merged cylinders
  reduce calls but disable Globe.GL's built-in individual point callbacks.
  Camera limits/reset remain in the rendering boundary. Mobile selection
  remains unverified and must pass the first working globe milestone's
  physical-phone smoke test before further work proceeds.
- **Filter/update boundary:** Keep the full normalized fixture/event set,
  category filters, timeline, and selected ID in application state. Derive
  visible category particle sets from that state and update layer data
  without rebuilding the globe or renderer. In the 5,000-fixture prototype,
  category and timeline changes took 0.30–0.40 ms for filtering plus the
  data setter on the measured desktop; this is not a mobile or GPU
  performance claim.
- **Assets and cost:** For the first neutral globe, use a local procedural
  Earth material with no external texture, boundary dataset, imagery, tiles,
  or hosted service. This is the P1-02 asset decision, not implemented code.
  Defer geographic boundaries and other external assets until separately
  verified for license, attribution, size, hosting, and offline use. Do not
  configure Cesium ion, hosted globe imagery, proprietary tiles, or an
  unapproved tile endpoint.
- **States and accessibility:** Show a loading state only while a local
  texture or renderer initializes; keep the fixture list available. On
  WebGL creation failure or context loss, show a clear status and switch to
  the semantic event-list view with retry when possible. The list is the
  keyboard/touch equivalent for marker selection; never rely on canvas
  picking, hover, or color alone; provide a visible category key and textual
  labels. Disable entrance/automatic motion and animated focus under
  `prefers-reduced-motion`.
- **Responsive strategy:** Let the globe remain the primary visual on
  desktop, with compact category controls and a feed/details panel. On
  mobile, give the globe the upper viewport and place feed/details in a
  touch-friendly sheet. Cap drawing-buffer pixel ratio, reduce visual
  effects, and test representative device hardware before setting any
  performance claim.

### Proposed first prototype hierarchy

```text
App (fixture state, selected event, categories, time window)
├── GlobalHeader (PULSE identity, fixture-only status)
├── CategoryRail / mobile category strip
├── Overview
│   ├── GlobeView
│   │   ├── Globe.GL instance
│   │   ├── Replaceable particle picker
│   │   └── WebGLFallback
│   └── EventFeed / accessible event list
├── EventDetails (replaces or accompanies the feed)
└── TimelineControls
```

The prototype should use clearly labelled local fixtures only. Selecting a
marker or list row selects the same event and focuses the globe; category and
time filters update the globe and feed together. Empty fixtures leave the
neutral Earth visible. This hierarchy and the visual treatment remain
proposed; no dashboard components, final design tokens, or live provider
behavior are implied.

## Verification

The actual test, lint, typecheck, build, and dev-server results are recorded
in the concise [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) and detailed
[PROGRESS.md](./PROGRESS.md).
