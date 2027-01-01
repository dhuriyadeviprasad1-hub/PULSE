# Architecture

The [master specification](../PULSE_MASTER_SPEC.md) is authoritative for
product intent and constraints. This document separates the current
implementation from future architecture.

## Current status

The React, TypeScript, and Vite application is client-rendered, with no
router, server, provider, or persistent state. P1-03 is VERIFIED: the shell
contains a dedicated `GlobeView` with a lazily loaded `GlobeRenderer`, local
procedural Earth texture, controls, and recoverable failure states. Event
markers, deterministic local fixtures, category visibility, an accessible
event list, selection, details, and custom picking are implemented for P1-04.
P1-04 remains overall IMPLEMENTED — NOT VERIFIED because mobile verification
and final release readiness remain incomplete.
P2-02 provides an isolated, tested USGS adapter. P2-03 adds application-side
live lifecycle/UI integration with a fail-closed publication policy. Public
live USGS display remains blocked; no live record reaches public UI.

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
    events/
      event.ts
      fixtures.ts
      EventRow.tsx
      EventDetails.tsx
      eventPresentation.ts
    data/
      usgs/
        fixtures.ts
        publicationPolicy.ts
        publicationPolicy.test.ts
        useUsgsEarthquakes.ts
        useUsgsEarthquakes.test.ts
        usgsAdapter.ts
        usgsAdapter.test.ts
    globe/
      GlobeView.tsx
      GlobeRenderer.tsx
      GlobeRenderer.test.tsx
      chooserPosition.ts
      picking.ts
      picking.test.ts
      earth-texture.svg
  main.tsx
  styles/
    global.css
  test/
    setup.ts
SvgIcons/
  earthquakes.svg
```

## Entry points and boundaries

- `index.html` provides document metadata and the React mount element.
- `src/main.tsx` loads global styling and mounts the app in React Strict Mode.
- `src/app/App.tsx` owns fixture/live event merging, category visibility,
  search, category-aware sorting, selected event identity, and the event
  ledger/details.
- `src/app/events/eventPresentation.ts` provides shared event search, ordering,
  provenance labels, and row text/time formatting. `EventRow.tsx` is shared by
  the ledger and chooser; `EventDetails.tsx` displays the selected event's
  available facts and source information.
- `src/app/events/event.ts` defines local event/category types, labels, and
  marker colors; `fixtures.ts` contains local-only demonstration records.
- `src/app/globe/GlobeView.tsx` owns the globe section, empty-data state,
  WebGL availability check, lazy-loading boundary, retryable fallback, and
  anchored, searchable ambiguous-marker chooser.
- `src/app/globe/GlobeRenderer.tsx` owns the `react-globe.gl` instance,
  pointer rotation and zoom controls, camera reset and limits, responsive
  sizing, reduced-motion behavior, WebGL context-loss recovery, category
  particle layers, and the replaceable screen-space picker.
- `src/app/globe/picking.ts` contains pure CSS-pixel hit testing, visible-
  surface exclusion, tunable thresholds, and pointer-gesture suppression.
`src/app/globe/earth-texture.svg` is a local procedural Earth asset.
`SvgIcons/earthquakes.svg` is used only by the Earthquakes Layers control.
- `src/styles/global.css` defines the initial dark-first tokens, responsive
  shell styling, focus outline, and reduced-motion handling.
- `src/app/App.test.tsx`, `GlobeRenderer.test.tsx`, and `picking.test.ts`
  cover application synchronization, renderer recovery, and picking logic.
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

- **Development priority:** Desktop/laptop implementation and primary
  verification come first until the complete planned product is implemented
  on the laptop. Continue responsive layouts, sensible breakpoints,
  touch-compatible controls where practical, keyboard accessibility, and
  shared components that can serve mobile without rebuilding the application.
  Do not introduce desktop-only assumptions into shared components. Dedicated
  mobile testing, phone optimization, and mobile-specific polish are deferred
  to a later mobile reliability phase; ordinary feature work should not spend
  disproportionate time on mobile layouts.
- Use the Vite client-rendered setup from the master specification; do not add
  a server or routing until a product need justifies it.
- Keep React state local until the shell needs shared state.
- Add provider adapters, validation, normalization, caching, and domain types
  only when a data integration is approved and in scope.
- P2-02 adds a provider-isolated USGS adapter under `src/app/data/usgs`.
  It validates the approved `all_day.geojson` FeatureCollection, normalizes
  supported fields into the shared `PulseEvent` model, preserves source
  identity/links/contributor identity, and uses typed errors plus an in-memory
  cache with validator support. It does not activate live UI display.
- P1-03 is VERIFIED using the approved `globe.gl` and `react-globe.gl`
  dependencies and a local procedural asset. The owner reports that the globe
  works smoothly on a physical Android device accessed through the Vite
  development server over local Wi-Fi; broader device and browser QA remains
  outstanding.
- P1-04 is overall IMPLEMENTED — NOT VERIFIED. Implementation is complete.
  Desktop verification is **VERIFIED — OWNER ACCEPTED** on 2026-12-31.
  Mobile verification is deferred to the dedicated mobile phase. Overall
  mobile/release readiness remains incomplete.
- P2-01 is VERIFIED and approved the official `all_day.geojson` feed with
  conditions. P2-02 is VERIFIED as adapter-only implementation; P2-03 remains
  responsible for UI activation, presentation, cache persistence, refresh,
  attribution, and error states.
- P2-03 is VERIFIED — WITH PUBLICATION RESTRICTION. The app now owns a live USGS lifecycle
  hook, fail-closed publication policy, live/fixture event merge, live status
  panel, refresh control, source attribution/link/details, and stale/error/
  empty/pending states. Default policy remains `NO_PUBLICATION`; no live
  record reaches public UI. Final full suite passed 53/53. Owner desktop
  verification confirmed live retrieval, rights-pending, refresh/count updates,
  disabled checkbox, fixture markers/selection/details. Live public display
  remains blocked.
- The default live adapter is module-level and stable. The previous default
  parameter created a new adapter on every App render, changing the lifecycle
  hook dependency and causing maximum-update-depth in the live-enabled browser.
  A regression test rerenders App and asserts adapter creation does not recur.
- P2-04 is a deferred rights-review/publication follow-up. It requires external
  contributor-rights evidence and source-specific approval. It is not a
  prerequisite for P3-01.
- P3-02 scope is documented: MET Norway Locationforecast is the selected
  primary global weather provider. EONET remains conditionally approved,
  with unrestricted public live display/redistribution blocked. NWS is
  optional US-only supplemental/deferred. Open-Meteo is excluded. Global
  severe-weather alerts are excluded. P3-02 implementation has not started.
- GQ-01 is an owner-approved supporting roadmap milestone before P3-02
  implementation. It is not a new numbered phase. GQ-01A will verify the
  existing `GlobeView`/`GlobeRenderer` boundary and change it only for genuine
  application-to-renderer coupling problems. GQ-01B/C will explore and then
  implement a selected realistic Earth appearance using Globe.GL; GQ-01D
  improves marker quality; GQ-01E refines the desktop UI; GQ-01F defines
  acceptance. Owner visual selection is required before GQ-01C. P3-02 remains
  deferred until GQ-01 acceptance.
- GQ-01A audit completed on 2027-01-01. Current App code has no Globe.GL
  import or renderer-specific implementation dependency. `GlobeView` owns
  lazy loading, WebGL availability/error handling, the overlap chooser, and
  stable application-facing props/callbacks. `GlobeRenderer` owns Globe.GL
  rendering, Earth material, camera controls, marker projection, and
  renderer-specific pointer integration. Pure picking and gesture logic is
  independent of Globe.GL. Camera focus/restoration remains inside the globe
  module. No genuine application-to-renderer coupling problem required a
  source correction. Direct camera focus/restoration assertions remain a
  GQ-01F test gap; existing tests cover selection/picking/context-loss/resize
  behavior.
- GQ-01B Concept B Cinematic Intelligence prototype completed on 2027-01-01
  as an owner-review prototype, not final implementation or acceptance.
  The prototype keeps the existing `GlobeView`/`GlobeRenderer` boundary and
  uses the existing Globe.GL/`react-globe.gl` renderer. The local
  `earth-cinematic.jpg` asset is a 4096×2048 equirectangular JPEG generated
  from public-domain Natural Earth 50m land geometry with procedural dark
  ocean, land/terrain colour, and controlled lighting. The asset is local;
  no runtime external asset request is introduced. The current renderer
  sets a dark canvas background, controlled blue atmosphere, directional
  light position, and MeshPhong shininess. The NASA two-hemisphere inverse
  projection was rejected for the prototype because it showed an unacceptable
  edge/seam artifact at the current initial longitude. Bundled Globe.GL
  example images were rejected because package code licensing did not
  establish image provenance or redistribution rights. GQ-01C remains
  blocked until explicit owner prototype approval.
- The exact owner-authorized NASA September 2004 Blue Marble Next Generation
  topography/bathymetry JPEG is now stored locally as
  `earth-nasa-september-2004.jpg` and referenced by the existing
  `GlobeRenderer` surface texture prop. The file is valid baseline JPEG,
  5400×2700, 2,402,871 bytes, SHA-256
  `4c6723e79dc7c1bdb8c193cdf8f946b10b9407bc9fd1164cdf5e75d0aa79ad3b`.
  Only the texture reference changed; existing lighting, atmosphere, camera,
  markers, UI and renderer settings remain unchanged.
- Future multiple globe appearances/user preference is a deferred enhancement.
  GQ-01B does not implement an appearance switching system or selector.
- GQ-01C Sun lighting foundation is IMPLEMENTED — NOT VERIFIED. The
  independent `sunPosition.ts` module calculates declination and subsolar
  longitude from UTC Julian-day time using NOAA/Jean Meeus solar equations.
  The subsolar point is converted to the exact Globe.GL scene coordinate
  convention and normalized. The existing built-in Three.js
  DirectionalLight receives that direction; no visible Sun object is created.
  The existing AmbientLight is set to 0.30 to retain night-side surface
  detail without flattening the terminator. The existing DirectionalLight
  intensity is 1.12 for controlled highlights and dimensionality. Production
  refreshes once per minute using current UTC. Fixed UTC
  timestamps are injectable for tests/screenshots. Context restoration
  reapplies the current direction. Owner visual acceptance is pending.
- GQ-01 atmospheric blue rim is IMPLEMENTED — NOT VERIFIED. The existing
  Globe.GL built-in atmosphere is a fixed-coefficient/power BackSide glow
  shader with public color/altitude tuning only. A `#3b82c4` / altitude
  `0.11` tuning trial remained gray/white at 20:51Z. A lightweight
  `ShaderMaterial` Fresnel rim mesh is now added inside the existing
  Globe.GL scene with a 1.025 radius shell, BackSide rendering,
  `#3b82c4`, opacity `0.35`, power `2.6`, depth testing disabled and no
  depth write. Built-in atmosphere is disabled. Direct
  `three@0.188.0`/exact types support the custom mesh. Actual browser
  20:51Z output still read gray/white, so the visual objective is not
  accepted and owner review remains pending.
- Controlled FrontSide/depthTest experiment: the custom rim changed only
  from BackSide/depthTest=false to FrontSide/depthTest=true. Radius 1.025,
  color #3b82c4, opacity 0.35, power 2.6, existing Fresnel expression,
  NormalBlending, toneMapped=false, depthWrite=false and transparent behavior
  remained unchanged. Temporary development instrumentation confirmed the
  custom rim was the active Globe.GL scene child attached to the renderer
  instance returned by `globe.renderer()`, with FrontSide=0,
  depthTest=true, radius 102.5 for globe radius 100 and renderer info
  24,048 triangles/two draw calls. Actual day/night/terminator/oblique
  browser output remained gray/white. The diagnostic instrumentation was
  removed.
- Constant-colour pipeline isolation: a temporary constant strong-blue
  fragment output with alpha `0.35` rendered visibly blue across the Earth
  disk. This established that the custom ShaderMaterial, scene attachment,
  renderer path, blending, color-space output and compositing can produce
  visible blue. The constant-blue diagnostic was removed.
- Silhouette-mask experiment: intended `#3b82c4` plus a simple
  `max(dot(normal, viewDirection),0)` silhouette mask produced a blue veil
  across the Earth disk rather than a concentrated edge. The mask was
  removed and the original Fresnel expression restored.
- Uniform inspection: rimColor was linear RGB
  `(0.043735,0.223228,0.552011)`, hex `3b82c4`; renderer output color space
  was `srgb`, toneMapping `0`, exposure `1`, material blending `1`
  (NormalBlending), toneMapped=false and transparent=true. The uniform/color
  pipeline was structurally correct. Normal/view-direction convention or
  cameraPosition uniform behavior remains unresolved.
- GQ-01D event marker visual redesign is VERIFIED — OWNER ACCEPTED. The
  existing particle marker rendering was replaced by Globe.GL circular HTML
  element dots using the existing event latitude/longitude/altitude values.
  All categories use identical circular geometry and exact approved colours;
  selected events receive a slightly larger dot, white ring and category halo.
  Marker DOM elements are pointer-events none. Application-owned selection,
  custom screen-space picking, projected coordinates, far-side exclusion,
  drag suppression, overlap chooser and camera behavior remain unchanged.
  The built-in HTML visibility modifier only updates the DOM element. A
  manual far-side defect led to application-owned scene traversal that sets
  CSS2DObject.visible and element.style.visibility from the existing camera/
  coordinate visibility calculation on controls change, initial ready,
  events change and context restoration. Selected styling is applied
  independently and never overrides geographic visibility. Owner visual
  acceptance is complete.
- GQ-03 Progressive Geographic Detail & City-Level Exploration is a future
  supporting milestone after GQ-01. It documents the owner's long-term vision
  for smooth global-to-regional-to-city satellite exploration while keeping
  Globe.GL/`react-globe.gl` as the current engine. It does not authorize a
  renderer migration, provider selection, dependency, API integration,
  imagery download or implementation. The existing event coordinate model
  remains authoritative; future markers must remain geographically anchored
  at every zoom level. MapTiler, Mapbox and other legally suitable alternatives
  are research candidates only. Separate explicit owner authorization is
  required before GQ-03 research or implementation begins, and eventual
  implementation should follow GQ-01 owner acceptance.
- See [DECISIONS.md](./DECISIONS.md) for stack compatibility evidence and
  alternatives.

## Phase 1 globe architecture — P1-03 verified; P1-04 implemented

P1-03's renderer boundary and P1-04's fixture-based event exploration are
implemented. P1-04 remains overall IMPLEMENTED — NOT VERIFIED because
mobile verification and final release readiness remain incomplete. The candidate comparison, zero-cost
analysis, bounded performance evidence, and approval history are recorded in
[ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).

- **Rendering boundary:** `GlobeView` encapsulates a lazily loaded
  `GlobeRenderer`, which owns one `react-globe.gl` instance. The renderer
  observes its container and passes measured dimensions to the globe. Keep
  the renderer mounted across selection and existing layer-visibility/filter
  changes; update marker/layer props instead of recreating WebGL.
- **Lifecycle:** The React wrapper uses `react-kapsule`; its unmount cleanup
  invokes Globe.GL's destructor, which pauses animation and disposes its
  layers, controls, and renderer. The current implementation disables
  auto-rotation and caps device pixel ratio; page-hidden rendering behavior
  and longer-term lifecycle performance remain broader QA considerations.
- **Current controls and recovery:** `GlobeRenderer` enables pointer
  rotation and zoom, disables pan, applies minimum/maximum camera distances,
  exposes reset, observes responsive size, respects reduced motion, and
  handles WebGL context loss/restoration. `GlobeView` reports loading,
  unavailable-WebGL, and lazy-chunk failure states with retry where recovery
  is possible. “No events” appears when the fixture dataset or visible layers
  contain no events.
- **P1-04 data boundary:** Local fixture records, layer visibility, existing
  filter state, and selected event ID are held in application state. Derive
  marker records only from fixtures with validated WGS84 coordinates
  (latitude −90..90, longitude −180..180); do not invent coordinates for
  events that lack them. Application state remains authoritative for
  selection, event-list state, and details. Marker and list selection update
  the same event, gently focus the globe, and open its details; closing
  details restores the prior globe view and filter state. Clear selection
  gracefully if the selected event is filtered out.
- **P1-04 markers and selection:** Particles use custom screen-space picking.
  Keep the picker encapsulated and replaceable inside `GlobeView`; it reports a
  selected event ID while application state remains authoritative. Prefer a
  pure hit-testing function that receives projected marker positions in
  CSS-pixel coordinates relative to the canvas. Determine visible-hemisphere
  eligibility from current globe/camera state; projected proximity alone
  does not exclude far-side markers. Disable built-in click selection and
  ignore picks while the WebGL context is lost. Suppress selection after
  drags, cancelled gestures, empty-space taps, and pinches. Recompute
  hit-test inputs after resize, zoom, and context restoration. Any pixel
  threshold is a tunable parameter, not a fixed requirement. Use an
  accessible chooser for close-but-distinct candidates and exact overlaps;
  never select arbitrarily. The chooser supports keyboard and touch and can
  be dismissed. Mobile verification is deferred to the dedicated mobile phase; see
  [ADR-003](./DECISIONS.md#marker-rendering-and-selection-follow-up).
- **P1-04 filter/update boundary:** Keep fixture records, layer visibility,
  the task's existing filtering behavior, and selected ID in application
  state. Keep selection synchronized between the globe, event list, and
  details; selection gently focuses the globe, and closing details restores
  the prior view and filter state. Update visible particle data without
  rebuilding the globe or renderer. Do not add timeline behavior or live
  provider integration to P1-04.
- **Assets and cost:** The implemented first neutral globe uses a local
  procedural Earth material with no external imagery, boundary dataset,
  tiles, or hosted service. Defer external assets until separately verified
  for license, attribution, size, hosting, and offline use. Do not configure
  Cesium ion, hosted globe imagery, proprietary tiles, or an unapproved tile
  endpoint.
- **P1-04 accessibility and fallback:** The accessible event list is rendered
  outside `GlobeView`, with keyboard and touch operation, textual labels, and
  a usable event-details interface. The list and details remain available
  when WebGL is unavailable or the context is lost. Selection does not depend
  on canvas picking, hover, or color alone. The current no-data P1-03 fallback
  is explanatory; the event interface is preserved in both failure states.
- **Responsive strategy:** The globe and event interface preserve
  responsive/mobile-compatible architecture. Desktop evidence and viewport
  emulation do not replace final mobile readiness. The master specification's
  Desktop First. Mobile Later. policy defers dedicated mobile testing and
  phone-specific correction to the later mobile phase.

### Implemented first exploration hierarchy

```text
App (fixture state, selected event, layer visibility)
├── GlobalHeader (PULSE identity, fixture-only status)
├── Layer controls / mobile layer strip
├── Overview
│   ├── GlobeView
│   │   ├── Globe.GL instance
│   │   └── Replaceable particle picker
│   ├── EventList (accessible alternative, outside GlobeView)
│   └── EventDetails
```

P1-04 uses clearly labelled local fixtures only. Selecting a marker or list
row updates the same application-selected event and its details. Existing
layer visibility/filtering stays synchronized across the globe, event list,
and details. Empty, single-event, and multiple-event fixtures remain usable;
the event list and details survive WebGL unavailability and context loss. No
live provider behavior, timeline, or broader dashboard functionality is
included.

## Verification

The actual test, lint, typecheck, build, and dev-server results are recorded
in the concise [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) and detailed
[PROGRESS.md](./PROGRESS.md).
