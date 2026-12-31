# Changelog

Notable repository changes are recorded here in reverse chronological order.
Application features will be listed only after they are implemented.

## [Unreleased] - 2027-01-01

- Finalized P3-02 roadmap scope: MET Norway Locationforecast is the selected
  primary global weather provider; EONET remains conditionally approved under
  a fail-closed publication boundary; NOAA/NWS is deferred optional US-only
  supplemental; Open-Meteo is excluded; global severe-weather alerts remain
  outside P3-02. P2-03 USGS publication restriction remains intact and P2-04
  remains deferred/not a P3-02 prerequisite.
- Clarified P3-02 implementation versus activation boundaries, refresh/
  caching, independent failure handling, validation/normalization/geometry,
  fixture tests, UI layers/details, units/timestamps, and explicit exclusions.
  P3-02 implementation has not started.
- Completed P3-01 independent EONET/weather source-requirements research.
  EONET is APPROVED WITH CONDITIONS for technical global natural-event
  visualization, subject to display/reuse rights, third-party source rights,
  attribution/disclaimer, geometry validation, and conservative caching.
  MET Norway locationforecast is APPROVED WITH CONDITIONS for zero-cost
  global current/forecast use; NOAA/NWS is APPROVED WITH CONDITIONS for
  US-only supplemental observations, forecasts and alerts. Open-Meteo remains
  INSUFFICIENT EVIDENCE because its free API is non-commercial-only and
  PULSE's commercial/non-commercial status is unresolved. Global
  severe-weather alerts remain unresolved.
- Recorded official URLs, verified live CORS/cache/rate behavior,
  assumptions, unresolved questions, licensing/attribution boundaries,
  free-tier limitations, and P3-01 completion evidence in source and roadmap
  documentation. No application source, test, dependency, API key, live
  integration, or P3-02 implementation work occurred.

## [Unreleased] - 2026-12-31

- Formalized the owner-approved Desktop First. Mobile Later. policy in the
  master specification: prioritize desktop/laptop product completion and
  primary verification, preserve responsive/mobile-compatible architecture,
  and defer comprehensive mobile testing and polish to the dedicated mobile
  phase.
- Verified P2-01’s USGS integration contract and approved the official
  `all_day.geojson` summary feed with conditions for MVP display. FDSN custom
  query remains deferred. The official Feed Lifecycle Policy URL currently
  returns 404; the direct official copyright page returned 403 from this
  environment, so its official content was retrieved through a text proxy and
  should be rechecked before P2-02 integration.
- Implemented and verified P2-02’s isolated USGS adapter for the approved
  `all_day.geojson` endpoint. The adapter validates/normalizes records,
  preserves source/contributor identity and links, uses typed errors and
  validator-aware in-memory caching, and has deterministic fixture tests.
  Live UI activation remains P2-03; contributor-rights review remains
  required before public display.
- Implemented P2-03’s desktop USGS application integration: lifecycle,
  refresh, fail-closed publication policy, live/fixture merge, status/error/
  empty/stale/pending states, source attribution/link/details, and
  outdated-request/cleanup protection. Live public display remains blocked
  by contributor-rights review. P2-03 is VERIFIED — WITH PUBLICATION
  RESTRICTION for desktop integration/lifecycle behavior.
- Owner desktop verification confirmed live retrieval, rights-pending,
  manual refresh/count updates, disabled live checkbox under default policy,
  fixture markers remaining visible, fixture marker selection, and fixture
  details. Live public USGS display remains unapproved.
- Added deferred P2-04 rights-review/publication follow-up. It requires external
  evidence and source-specific approval; it is not a P3-01 prerequisite.
- Remediated the P2-03 live-enabled browser maximum-update-depth regression by
  stabilizing the default USGS adapter at module scope. Added a rerender
  regression test. Final full suite passed 53/53; the existing GlobeRenderer
  lazy-loading test passed 3/3 independently. Prior full-suite repeated runs
  passed 2/2 before the fix; after the fix two attempts produced 51/52 due
  lazy timeout, then final suite 53/53.
- Recorded the known mobile event-overlap chooser touch issue: it appears
  briefly and disappears automatically during touch interaction. Dedicated
  investigation/correction is deferred unless it also affects desktop.
- Verified the bounded P1-03 neutral globe and fallback after the owner
  reported physical Android testing through the Vite development server over
  local Wi-Fi and observed that the globe works smoothly.
- Implemented P1-04 fixture-based globe markers, category layers, an
  accessible event list and details, synchronized selection, and custom
  ambiguity-aware screen-space picking. Desktop verification was
  **VERIFIED — OWNER ACCEPTED** on 2026-12-31; mobile verification is deferred.

## [Unreleased] - 2026-12-27

- Recorded provisional approval of the Globe.GL/`react-globe.gl` baseline and
  particle screen-space picking method for desktop evidence, plus approval of
  desktop-first development; mobile usability remains a release requirement
  and production implementation remains separately unauthorized.
- Verified a procedural, offline Earth-material choice for the first neutral
  globe without adopting external imagery or geographic assets.
- Established the React, TypeScript, and Vite application foundation with a
  minimal PULSE development shell.
- Added strict TypeScript checking, ESLint, Vitest, React Testing Library, and
  initial application-shell tests.
- Updated setup, architecture, design-foundation, testing, decision, and
  development-status documentation.
- Added the mandatory AI agent contract and phase-based task and progress
  tracking documents.
