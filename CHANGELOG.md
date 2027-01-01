# Changelog

Notable repository changes are recorded here in reverse chronological order.
Application features will be listed only after they are implemented.

## [Unreleased] - 2027-01-01

- Implemented the owner-approved continuous-space Observatory UI for
  desktop-first review. The full page uses one near-black background,
  quiet header/status/footer, 200 px left and 300 px right columns,
  a centre globe between them, real layer checkbox toggles with category
  shapes/colours/counts, independent event-list scrolling, selected-row
  visibility, details beneath the list, and a keyboard-accessible
  interaction hint. Existing renderer, selection, picking, camera,
  publication-policy and provider behavior remains unchanged. Exact
  1440×900 and 1280×720 selected and long-list screenshots were captured;
  owner visual acceptance remains pending.
- Replaced the GQ-01B procedural Natural Earth texture reference with the
  exact owner-authorized NASA Blue Marble Next Generation September 2004
  topography/bathymetry JPEG. The valid baseline JPEG is 5400×2700,
  2,402,871 bytes, SHA-256
  `4c6723e79dc7c1bdb8c193cdf8f946b10b9407bc9fd1164cdf5e75d0aa79ad3b`.
  Existing lighting, atmosphere, camera, markers, UI and renderer settings
  remain unchanged. The exact dataset page identifies NASA Earth Observatory
  as creator; general NASA media guidance and the absence of a visible
  third-party notice/source-specific unrestricted licence are recorded.
- Implemented the GQ-01B Concept B — Cinematic Intelligence owner-review
  prototype. It keeps Globe.GL/`react-globe.gl`, uses a local 4096×2048
  equirectangular JPEG generated from public-domain Natural Earth 50m land
  geometry, adds procedural dark ocean/land/terrain treatment, controlled
  blue atmosphere, directional lighting, dark canvas background, and
  MeshPhong shininess. The prototype is IMPLEMENTED — NOT VERIFIED and
  awaits explicit owner visual approval before GQ-01C.
- Rejected the NASA two-hemisphere inverse projection for the prototype
  because it showed an unacceptable edge/seam artifact at the current initial
  longitude. Rejected bundled Globe.GL example Earth images because package
  code licensing did not establish image provenance or redistribution rights.
  Natural Earth terms explicitly permit public-domain use for personal,
  educational, and commercial purposes with no permission required.
- Recorded the future multiple-globe-appearance/user-preference enhancement
  as deferred. GQ-01B does not implement appearance switching or a selector.
- Completed GQ-01A renderer-boundary verification. Current repository
  inspection found no genuine application-to-renderer coupling problem that
  requires a source-code correction before GQ-01B–GQ-01E. App remains
  independent of Globe.GL details; GlobeView owns lifecycle/fallback/chooser
  boundaries; GlobeRenderer owns renderer-specific controls/projection;
  pure picking/gesture logic remains independent. Direct camera
  focus/restoration assertions remain a GQ-01F test gap. GQ-01 remains
  IN PROGRESS; GQ-01B remains stopped pending owner authorization.
- Added owner-approved supporting roadmap milestone GQ-01 — Globe and UI
  Visual Quality before P3-02 implementation. GQ-01 is not a new numbered
  phase. It covers renderer-boundary verification, visual exploration,
  selected Earth implementation, marker quality, desktop UI refinement, and
  acceptance. Owner visual selection is required before the selected Earth
  direction is implemented. P3-02 implementation remains deferred until
  GQ-01 acceptance and still requires explicit owner start authorization.
- Recorded the authoritative GQ-01 decisions: keep Globe.GL and
  `react-globe.gl`; do not migrate to CesiumJS or another renderer; do not
  build a generic multi-renderer framework; preserve application-owned event/
  selection/filter/details/publication-policy architecture; strengthen the
  existing GlobeView/GlobeRenderer boundary only where inspection demonstrates
  a need; keep desktop-first development; defer mobile-specific polish/
  comprehensive phone QA; use zero-cost, license-verified assets/dependencies.
- This GQ-01 change is documentation-only. No application source, test,
  dependency, asset, visual implementation, architectural implementation, or
  P3-02 provider integration work occurred.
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
