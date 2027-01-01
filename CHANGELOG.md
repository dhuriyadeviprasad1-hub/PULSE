# Changelog

Notable repository changes are recorded here in reverse chronological order.
Application features will be listed only after they are implemented.

## [Unreleased] - 2027-01-02

- Implemented and desktop-verified the GQ-02 high-density event experience:
  compact searchable/sortable event rows, an anchored overlap chooser with
  large-group search, and tiered event details with provenance and source
  links. Preserved the existing globe/markers, live-data lifecycle and
  publication policy. The full 96-test suite, typecheck, lint, production
  build, and 1280×720/1440×900 browser checks passed; owner visual acceptance
  and mobile verification remain outstanding.
- Assigned GQ-02 to the owner-authorized High-Density Event Information
  Experience. Renumbered the existing future Progressive Geographic Detail &
  City-Level Exploration milestone to GQ-03 without changing its scope,
  deferred status, or authorization gates. The UI implementation remains
  subject to its documented acceptance checks.

## [Unreleased] - 2027-01-01

- Isolated the GQ-01 atmospheric-rim colour pipeline. A temporary constant
  strong-blue fragment output with alpha 0.35 rendered visibly blue across
  the Earth disk in the actual browser. This established that the custom
  ShaderMaterial, scene attachment, renderer path, blending, color-space
  output and compositing can produce visible blue. A temporary intended
  #3B82C4 uniform plus a simple view-angle silhouette mask produced a blue
  veil across the disk rather than a concentrated edge. The mask and
  constant-blue diagnostic were removed; the original Fresnel expression
  was restored. Uniform inspection found rimColor linear RGB
  (0.043735,0.223228,0.552011), hex 3B82C4; renderer output color space
  srgb, toneMapping 0, exposure 1, material blending NormalBlending,
  toneMapped=false and transparent=true. The uniform/color pipeline was
  structurally correct. Normal/view-direction convention or cameraPosition
  uniform behavior remains unresolved.
- Controlled a GQ-01 atmospheric-rim rendering experiment. The custom rim
  changed only from BackSide/depthTest=false to FrontSide/depthTest=true.
  Radius 1.025, #3B82C4 color, opacity 0.35, Fresnel power 2.6, existing
  Fresnel expression, NormalBlending, toneMapped=false, depthWrite=false and
  transparent behavior remained unchanged. Temporary development
  instrumentation confirmed the rim was the active Globe.GL scene child
  attached to `globe.renderer()`, with FrontSide=0, depthTest=true,
  radius 102.5 for globe radius 100 and renderer info 24,048 triangles/two
  draw calls. Actual day/night/terminator/oblique browser output remained
  gray/white rather than clearly blue. Earth surface was not covered by a
  blue veil, rotation did not flicker, markers remained readable and
  selection/details/camera synchronization remained unchanged. The
  diagnostic instrumentation was removed. `npm ls three --all` showed one
  root Three.js 0.188.0 instance and all renderer dependencies deduped;
  Vite has no optimizeDeps/resolve.dedupe setting. A current reload did not
  repeat the warning, while an earlier direct-import reload showed
  `THREE.WARNING: Multiple instances of Three.js being imported.` No
  bundler configuration change was made without evidence.
- Added a GQ-01 atmospheric blue rim implementation attempt inside the
  existing Globe.GL scene. The built-in Globe.GL atmosphere was audited;
  public color/altitude tuning could not produce a clearly blue rim in the
  actual 20:51Z browser render. A lightweight direct Three.js
  `ShaderMaterial` Fresnel rim mesh now uses a 1.025 radius shell,
  BackSide rendering, #3B82C4, opacity 0.35, power 2.6, depth testing
  disabled and no depth write. Built-in atmosphere is disabled. Direct
  `three@0.188.0` and exact type definitions support the mesh. Actual
  browser output still read gray/white rather than clearly blue, so this
  implementation is not visually accepted. Owner visual review remains
  pending. Direct Three.js import emits the standard multiple-instances
  development warning because Globe.GL bundles its own Three.js copy.
  No runtime failure was observed.
- Refined the existing GQ-01C invisible astronomical Sun lighting for a
  more realistic cinematic Earth. DirectionalLight intensity changed from
  the built-in default `1.0` to `1.12`; AmbientLight changed from `0.35` to
  `0.30`. The astronomical UTC Sun calculation, NASA texture, atmosphere,
  MeshPhong shininess, markers, camera and Observatory layout remain
  unchanged. A `0.25` ambient trial was rejected because the 20:51Z night
  view lost too much geographic context. Fixed-UTC desktop screenshots were
  inspected at 2024-06-20 12:00Z daytime, 20:51Z nighttime and 06:00Z
  near-terminator. No atmospheric rim, custom day/night shader, city-light
  texture, cloud, visible Sun object or renderer change was introduced.
- Implemented GQ-01D event marker visual redesign. Existing particle markers
  now use identical CSS circular HTML dots positioned through the existing
  event coordinates. The six current categories use exact approved colours:
  #FF5B5B, #FFAD42, #35BDF2, #A78BFA, #42D6A0 and #6685FF. Selected events
  receive a slightly larger dot, white ring and restrained category halo.
  No animation was introduced. Marker DOM
  elements are pointer-events none; custom screen-space picking, far-side
  exclusion, drag suppression, overlap chooser, selection and camera behavior
  remain unchanged. Full tests/typecheck/lint/build passed. Owner visual
  acceptance, initially pending at implementation, is now VERIFIED — OWNER
  ACCEPTED.
- Corrected the GQ-01D selected HTML marker far-side visibility defect.
  The built-in Globe.GL HTML visibility modifier only updated DOM element
  visibility and did not reliably refresh CSS2DObject.visible after camera
  rotation. The renderer now application-owned refreshes scene-object
  visibility from the existing camera/coordinate calculation on controls
  change, initial ready, events change and context restoration. Selected
  styling is independent and never overrides geographic visibility.
- Documented future supporting milestone GQ-03 — Progressive Geographic
  Detail & City-Level Exploration after GQ-01 in the supporting roadmap.
  GQ-03 preserves the owner's vision for smooth global-to-regional-to-city
  satellite exploration, recognizable city/neighbourhood geography,
  coordinate-authoritative event markers, progressive loading, licensing/
  attribution research, performance/fallbacks and owner visual acceptance.
  Street-level and individual-building-level exploration are not mandatory.
  MapTiler, Mapbox and other suitable alternatives are research candidates
  only; no provider, architecture, dependency or implementation is selected.
  Separate explicit owner authorization is required before GQ-03 research or
  implementation. GQ-01 remains active and P3-02 remains NOT STARTED.
- Implemented the GQ-01C invisible astronomical Sun lighting foundation.
  The existing Three.js DirectionalLight now receives a normalized UTC Sun
  direction from an independent NOAA/Jean Meeus solar-position module.
  Subsolar latitude/longitude converts to Globe.GL scene coordinates,
  production refreshes once per minute, fixed UTC timestamps are injectable,
  and context restoration reapplies the current direction. AmbientLight is
  0.35 to retain night-side texture detail. No visible Sun object or shader
  system was added. Exact 1440×900 fixed-time screenshots were captured at
  2024-03-20 12:00Z, 2024-06-20 20:51Z and 2024-12-21 09:20Z.
  Implementation is not verified or accepted; owner visual review remains
  pending.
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
