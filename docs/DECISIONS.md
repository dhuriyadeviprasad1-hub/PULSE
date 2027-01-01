# Decision Log

This log records decisions and open questions from the
[master specification](../PULSE_MASTER_SPEC.md). A direction described as
recommended or provisional is not an accepted implementation decision.

## Established product constraints

| Topic | Established direction | Reference |
| --- | --- | --- |
| Product identity | Name: PULSE. Tagline: “The world never stops.” | Sections 1.1–1.2 |
| Cost | Zero-cost operation is a hard constraint. | Sections 1.5 and 11 |
| Initial privacy posture | No account or personal profile is required. | Section 12.1 |
| Provider integrations | Isolate providers behind adapters and normalize data. | Sections 7–8 |
| Architecture default | Frontend-first; a hosted backend is not required by default. Reassess only when justified. | Section 8.6 |
| Product trust | Present sourced information transparently; PULSE is not an emergency authority. | Sections 1.3 and 12.3 |

## ADR-001: Initial application foundation

- **Status:** Accepted for Phase 0.
- **Date:** 2026-12-26.
- **Context:** Establish the smallest useful application shell, development
  tools, and automated test setup while keeping the zero-cost requirement.
- **Decision:** Use React 19.3.1, TypeScript 6.0.3, Vite 8.4.6, and npm
  11.19.0. Use Vitest 5.1.2 with jsdom and React Testing Library; use ESLint
  10.17.0 with typescript-eslint 8.77.0. Pin direct dependency versions and
  commit the npm lockfile.
- **Compatibility evidence:** At verification time Vite 8 requires Node
  `^20.19.0 || >=22.12.0`; ESLint 10 requires Node
  `^20.19.0 || ^22.13.0 || >=24`; Vitest 5 requires Node
  `^22.12.0 || ^24.0.0 || >=26.0.0` and supports Vite 8. jsdom 31 requires
  Node `^22.22.2 || ^24.15.0 || >=26.0.0`. The available Node 24.21.0 and npm
  11.19.0 satisfy these requirements.
- **Runtime note:** The official Node release page listed 24.24.0 as the
  current Node 24 LTS patch at verification time. The available 24.21.0
  runtime is compatible but should be updated to the latest Node 24 patch
  before ongoing development.
- **TypeScript constraint:** TypeScript 7.1.2 is the current npm `latest`,
  but typescript-eslint 8.77.0 declares TypeScript `>=4.8.4 <6.1.0`.
  TypeScript 6.0.3 is therefore selected as the newest stable compatible
  release series found; revisit after typescript-eslint adds TypeScript 7
  support.
- **Licenses:** React and React DOM, Vite and its React plugin, ESLint,
  typescript-eslint, Vitest, jsdom, React Testing Library and its support
  packages, and type-definition packages report MIT licenses. TypeScript
  reports Apache-2.0. No paid services or runtime data providers are added.
- **Alternatives:** TypeScript 7 was rejected for now due to the lint
  toolchain peer constraint. A React framework, router, state library, UI
  kit, and separate test runner were not added because this phase does not
  require their functionality; Vite is the specified build direction and
  Vitest integrates with it.
- **Trade-offs:** The foundation intentionally has no server rendering,
  routing, shared state manager, or globe implementation. These should be
  revisited only when requirements justify them.

### Verification references

- [Vite getting started and Node requirements](https://vite.dev/guide/)
- [Vite TypeScript and build guidance](https://vite.dev/guide/features#typescript)
- [React documentation](https://react.dev/learn)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [Vitest getting started](https://vitest.dev/guide/)
- [typescript-eslint setup](https://typescript-eslint.io/getting-started/)
- [ESLint getting started](https://eslint.org/docs/latest/use/getting-started)
- [React Testing Library introduction](https://testing-library.com/docs/react-testing-library/intro/)
- Exact package versions and peer ranges were checked in npm registry metadata
  on 2026-12-26.

## Open decisions

The initial UI values are not a final design system. The project owner
approved Globe.GL with `react-globe.gl` as the Phase 1 library baseline and
approved particles with custom screen-space picking as the initial marker
method. The master specification now defines Desktop First. Mobile Later.
as authoritative. Mobile usability remains a final-release requirement.
The owner authorized fixture-based P1-04 implementation on
2026-12-31; mobile verification is deferred to the dedicated mobile phase.
The master
specification's verification register
also remains open for data-provider terms, place search, hosting eligibility,
optional local AI, and PWA scope before their relevant implementation.

## ADR-004: Desktop-first development strategy

- **Status:** Owner-approved.
- **Date:** 2026-12-31.
- **Context:** PULSE development needs a clear priority while the complete
  planned product is still being implemented. The existing project
  requirements still require responsive desktop/mobile behavior and
  accessibility, but dedicated mobile reliability work has repeatedly
  competed with desktop feature completion.
- **Decision:** Prioritize desktop/laptop UI, globe quality, interactions,
  event exploration, and planned product functionality until the complete
  planned product is implemented on the laptop. Primary visual and functional
  verification is desktop-first.
- **Rationale:** Focus limited implementation and verification effort on
  completing the planned product experience on the primary development
  platform, then perform a dedicated mobile reliability pass.
- **Mobile compatibility boundary:** Desktop-first does not mean
  desktop-only. Continue responsive layouts and sensible breakpoints,
  touch-compatible controls where practical, keyboard accessibility, and
  shared components that do not require rebuilding for mobile. Avoid
  desktop-only assumptions in shared components. Do not spend disproportionate
  time on mobile-specific polish during ordinary feature development.
- **Deferred mobile work:** Comprehensive mobile testing, mobile-specific
  polish, phone optimization, and dedicated investigation/correction of
  mobile-only issues are deferred to a later mobile reliability phase.
- **Known mobile issue:** The event overlap chooser appears briefly and
  disappears automatically during touch interaction on mobile. Keep it
  documented and defer dedicated investigation/correction to the later mobile
  reliability phase unless it also affects desktop. Existing desktop selection
  behavior remains preserved.
- **Specification resolution:** On 2026-12-31 the owner explicitly authorized
  updating the master specification. Its Desktop First. Mobile Later. policy
  now takes precedence over conflicting mobile timing, milestone verification,
  and physical-device testing requirements during desktop completion.
  Mobile compatibility and final-release requirements remain mandatory.
  P1-04 remains overall `IMPLEMENTED — NOT VERIFIED`; mobile verification is
  deferred, while desktop acceptance permits subsequent desktop milestones.

## ADR-008: GQ-01 visual-quality milestone and P3-02 deferral

- **Status:** Owner-approved roadmap addition.
- **Date:** 2027-01-01.
- **Context:** The completed read-only audit found no explicit original
  roadmap milestone for premium globe/UI visual quality. The current
  procedural Earth is explicitly recorded as a low-poly visual follow-up,
  while Phase 7 general polish does not define the required premium globe
  milestone. P3-02 provider adapters/live weather layers should not begin
  before the visual-quality milestone.
- **Decision:** Add supporting milestone GQ-01 — Globe and UI Visual Quality
  before P3-02 implementation. GQ-01 is not a new numbered phase and preserves
  existing milestone identifiers. P3-02 implementation remains on hold until
  GQ-01 acceptance, with explicit owner start authorization still required.
- **Renderer/architecture constraints:** Keep Globe.GL and
  `react-globe.gl` as the chosen renderer. Do not migrate to CesiumJS or
  another renderer, and do not build a generic multi-renderer framework.
  Preserve application-owned event, selection, filtering, details, and
  publication-policy architecture. Strengthen the existing
  `GlobeView`/`GlobeRenderer` boundary only where actual inspection
  demonstrates a genuine need. Keep camera-specific operations inside the
  globe module wherever practical and avoid unnecessary abstraction.
- **Master specification conflict:** Master specification section 10.2 says
  CesiumJS is a possible alternative if the product later requires richer
  geospatial terrain, 3D tiles, or advanced geospatial capabilities, subject
  to documented technical comparison and approval. The owner-authoritative
  GQ-01 decision says do not migrate to CesiumJS or another globe renderer.
  This supporting roadmap follows the owner decision and does not modify the
  master specification. Any future alternate-engine decision requires explicit
  owner authorization and a master-specification amendment; GQ-01 does not
  authorize it.
- **Visual process:** GQ-01A verifies the boundary. GQ-01B creates two or
  three realistic Earth appearance concepts using the existing renderer,
  evaluates surface/detail, natural colour, day/night where practical,
  lighting/shading, atmosphere/depth, and surrounding interface relationship,
  and presents screenshots/trade-offs. Owner visual selection is required
  before GQ-01C. GQ-01C implements the selected Earth appearance. GQ-01D
  improves marker quality; GQ-01E refines the desktop console design system;
  GQ-01F defines acceptance.
- **GQ-01B Concept B selection:** On 2027-01-01 the owner selected Concept B
  — Cinematic Intelligence as the primary globe direction. The working
  prototype uses the existing Globe.GL/`react-globe.gl` renderer and a local
  4096×2048 equirectangular JPEG generated from public-domain Natural Earth
  50m land geometry with procedural dark ocean/land/terrain treatment.
  Controlled blue atmosphere, directional lighting, and MeshPhong shininess
  remain inside the existing renderer. The prototype is owner-review pending,
  not final implementation or acceptance.
- **Asset decision:** Natural Earth 50m land geometry is public domain under
  Natural Earth's official terms and may be used for personal, educational,
  and commercial purposes with no permission required. Credit is optional;
  record “Made with Natural Earth.” The NASA two-hemisphere inverse projection
  was verified and reusable but rejected for the prototype due a visible
  edge/seam artifact at the current initial longitude. Bundled Globe.GL
  example Earth images were rejected because package code licensing did not
  establish image provenance or redistribution rights.
- **NASA September 2004 texture retry:** On 2027-01-01 the owner authorized
  the exact official September 2004 asset URL. The download succeeded as a
  valid baseline JPEG, 5400×2700, 2,402,871 bytes, SHA-256
  `4c6723e79dc7c1bdb8c193cdf8f946b10b9407bc9fd1164cdf5e75d0aa79ad3b`.
  The official dataset page identifies “Blue Marble: Next Generation with
  Topography and Bathymetry,” September 2004, 5400×2700 global 8 km/pixel,
  and NASA Earth Observatory as creator. The exact page did not show a
  separate third-party copyright notice or source-specific unrestricted
  redistribution licence. General NASA media guidance states NASA content
  is generally not subject to U.S. copyright and should be acknowledged;
  third-party copyright-protected material is marked and NASA's use does not
  convey rights. Record this limitation and recheck before public release.
- **Future enhancement:** Multiple globe appearances/user preference remains
  deferred. GQ-01B does not implement appearance switching or a selector.
- **Development and cost boundary:** Desktop-first visual development remains
  in effect. Mobile-specific polish and comprehensive phone QA remain
  deferred. Use zero-cost, license-verified assets and dependencies only.
  Verify asset licensing before use and record licences/attribution.
- **Exclusions:** GQ-01 does not implement MET Norway, NASA EONET, NOAA/NWS,
  P3-02 provider adapters/live weather layers, public live USGS activation,
  P2-04 contributor rights review, or dedicated mobile visual polish.
- **Consequences:** GQ-01A/B can proceed from the current roadmap. GQ-01C
  cannot proceed until owner visual selection. P3-02 remains NOT STARTED and
  cannot begin until GQ-01 acceptance. Existing data and fixture
  functionality must remain intact.

- **GQ-01C Sun lighting implementation:** The Sun is an invisible Three.js
  DirectionalLight using the existing Globe.GL built-in light. UTC timestamp
  calculations use NOAA/Jean Meeus solar equations, UTC Julian-day math,
  declination, equation-of-time and subsolar longitude. The subsolar
  latitude/longitude is converted to the exact Globe.GL scene coordinate
  convention `(cos(dec)*sin(lon), sin(dec), cos(dec)*cos(lon))` and
  normalized. Production uses current UTC and refreshes every 60 seconds;
  fixed timestamps are injectable for deterministic tests/screenshots.
  AmbientLight intensity is 0.30 for night-side detail without destroying
  geographic context. DirectionalLight intensity is 1.12 for controlled
  highlights and dimensionality. Context restoration reapplies the current
  direction and intensities. The implementation is
  IMPLEMENTED — NOT VERIFIED; owner visual acceptance is pending.
- **GQ-01C task-label collision:** The owner task dated 2027-01-01 explicitly
  names “GQ-01C — Implement the invisible astronomical Sun lighting
  foundation,” while the existing roadmap GQ-01C describes Earth visual
  quality. This collision is recorded, not silently resolved. The Sun
  foundation implementation is separate from the existing roadmap Earth
  visual-quality scope.
- **GQ-01 atmospheric blue rim:** The existing Globe.GL built-in atmosphere
  uses fixed coefficient `0.1`, power `3.5`, hollow radius equal to the
  globe, and public color/altitude tuning. A `#3b82c4` / altitude `0.11`
  tuning trial remained gray/white at 20:51Z. A lightweight direct Three.js
  `ShaderMaterial` Fresnel rim mesh was added inside the existing Globe.GL
  scene with a 1.025 radius shell, BackSide rendering, `#3b82c4`, opacity
  `0.35`, power `2.6`, depth testing disabled and no depth write.
  Built-in atmosphere is disabled. Actual browser output still read
  gray/white, so the visual objective is not accepted. Direct Three.js import
  emits the standard multiple-instances development warning because
  Globe.GL bundles its own Three.js copy. No runtime failure was observed.
- **Controlled FrontSide/depthTest experiment:** The custom rim changed only
  from BackSide/depthTest=false to FrontSide/depthTest=true. Radius 1.025,
  color #3b82c4, opacity 0.35, power 2.6, existing Fresnel expression,
  NormalBlending, toneMapped=false, depthWrite=false and transparent behavior
  remained unchanged. Temporary development instrumentation confirmed the
  rim was the active Globe.GL scene child attached to `globe.renderer()`,
  with FrontSide=0, depthTest=true, radius 102.5 for globe radius 100 and
  renderer info 24,048 triangles/two draw calls. Actual day/night/
  terminator/oblique browser output remained gray/white. The diagnostic
  instrumentation was removed. `npm ls three --all` showed one root Three.js
  0.188.0 instance and all renderer dependencies deduped; Vite has no
  optimizeDeps/resolve.dedupe setting. A current reload did not repeat the
  warning, while an earlier direct-import reload showed the
  multiple-instances warning. No bundler change was made without evidence.
- **Constant-colour pipeline isolation:** A temporary constant strong-blue
  fragment output with alpha `0.35` rendered visibly blue across the Earth
  disk. This established that the custom ShaderMaterial, scene attachment,
  renderer path, blending, color-space output and compositing can produce
  visible blue. The constant-blue diagnostic was removed.
- **Silhouette-mask experiment:** Intended `#3b82c4` plus a simple
  `max(dot(normal, viewDirection),0)` silhouette mask produced a blue veil
  across the Earth disk rather than a concentrated edge. The mask was
  removed and the original Fresnel expression restored.
- **Uniform inspection:** rimColor was linear RGB
  `(0.043735,0.223228,0.552011)`, hex `3b82c4`; renderer output color space
  was `srgb`, toneMapping `0`, exposure `1`, material blending `1`
  (NormalBlending), toneMapped=false and transparent=true. The uniform/color
  pipeline was structurally correct. Normal/view-direction convention or
  cameraPosition uniform behavior remains unresolved.

## ADR-009: GQ-03 progressive geographic detail and city-level exploration

- **Status:** Owner-approved future supporting roadmap addition.
- **Date:** 2027-01-01.
- **Context:** The current NASA Blue Marble global texture provides a strong
  cinematic global view but does not provide city-level geographic detail.
  The product owner wants future smooth zoom from the global Earth to
  recognizable regional and city/neighbourhood satellite imagery while
  preserving one continuous Earth experience.
- **Decision:** Add future supporting milestone GQ-03 — Progressive Geographic
  Detail & City-Level Exploration after GQ-01 in the supporting roadmap.
  GQ-03 remains NOT STARTED. Its identifier was updated on 2027-01-02 when
  GQ-02 was assigned to the separately authorized High-Density Event
  Information Experience; this change does not alter the geographic
  milestone's scope or gates. GQ-03 does not interrupt or replace GQ-01, does
  not authorize research or implementation, and does not alter P3-02's NOT
  STARTED status.
- **Target experience:** Smooth zoom from the existing NASA Blue Marble global
  Earth to higher-resolution regional imagery and recognizable city/
  neighbourhood geography. Street-level and individual-building-level
  exploration are not mandatory.
- **Renderer boundary:** Keep Globe.GL and `react-globe.gl` as the current
  rendering engine. No renderer migration is authorized. Future research may
  investigate progressive tiles, multi-resolution texture/tile loading,
  camera-driven material updates, smooth transitions, terrain, caching,
  network/GPU/memory performance and fallbacks.
- **Provider boundary:** MapTiler, Mapbox and other legally suitable alternatives
  are research candidates only. No provider is selected. Before integration,
  research commercial/non-commercial rights, attribution, API keys/accounts,
  free-tier limits/pricing, caching/redistribution restrictions, global and
  India city-level coverage/resolution, and intended-use terms. Google Earth
  imagery is not assumed reusable.
- **Geographic accuracy:** Existing event coordinates remain authoritative.
  Satellite imagery must align with geographic coordinates. Event markers
  must remain anchored to the same latitude/longitude at every zoom level.
  Do not introduce visual offsets or approximate positioning to compensate
  for imagery transitions.
- **Authorization gate:** Separate explicit owner authorization is required
  before GQ-03 research or implementation begins. Eventual implementation
  should be planned only after current GQ-01 work reaches owner acceptance.
- **Consequences:** GQ-03 is preserved as a future long-term vision, not an
  active task. GQ-01 remains a separate globe-quality workstream. P3-02
  remains NOT STARTED.
  No dependency, provider, API, image download, UI, test or implementation
  work occurs as part of this decision.

## ADR-002: Documentation authority and progress tracking

- **Status:** Accepted.
- **Date:** 2026-12-26.
- **Decision:** Keep the master specification as the product authority and
  use [AGENTS.md](../AGENTS.md) as the mandatory agent operating contract.
  Keep approved architecture decisions here, technical guidance in its
  relevant document, planned work in [TASKS.md](./TASKS.md), and detailed
  implementation evidence in [PROGRESS.md](./PROGRESS.md).
- **Conflict handling:** Do not silently reconcile conflicting documents.
  Report the exact conflict and affected requirements; ask for clarification
  when work depends on resolution. Do not change the master specification
  without explicit authorization.
- **Reason:** Separate product requirements, approved decisions, execution
  planning, and observed implementation status so long-running work remains
  traceable without duplicating or weakening the specification.

## ADR-005: USGS earthquake integration contract

- **Status:** Approved with conditions.
- **Date:** 2026-12-31.
- **Context:** P2-01 must verify the current official USGS earthquake
  contract before P2-02 adapter implementation.
- **Decision:** Use the official
  `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson`
  summary feed for the MVP display integration. FDSN custom query remains
  deferred unless a later acceptance criterion requires it.
- **Schema:** The official GeoJSON summary feed is a FeatureCollection.
  Features use `properties` for magnitude, place, event time, updated time,
  URL, detail URL, status, network/source identifiers, magnitude type,
  and other optional fields. `geometry.coordinates` contains longitude,
  latitude, and depth. `id` is the preferred event identifier.
- **Access:** No authentication is required. Live GET/OPTIONS probes returned
  `Access-Control-Allow-Origin: *`, GET/OPTIONS methods, and wildcard headers.
- **Update/cache:** Official feed documentation states all summary feeds update
  every minute. Live headers returned `Cache-Control: public, max-age=60`,
  `Last-Modified`, and a 60-second `Expires` value. Use conservative refresh
  and stale-cache fallback.
- **Limits:** No explicit request quota/rate limit was found in current official
  docs. FDSN `limit` is capped at 20,000. FDSN time/area limits are described
  as evaluated but not enforced yet and may be rejected in the future.
- **Licensing/attribution:** Current official USGS Copyrights and Credits
  policy states USGS-authored or produced material is in the U.S. public
  domain and asks for proper credit. This applies to USGS-authored or
  produced material; it does not establish blanket public-domain status for
  every third-party contribution included in ComCat. Use
  `Credit: U.S. Geological Survey` and link to the original USGS event page.
  PULSE public display of event information is itself a form of reuse.
  Contributor-rights review must therefore cover public display,
  redistribution, and reuse whether or not PULSE is commercial. Preserve
  `net`, `sources`, and `ids`, and recheck third-party contributor licensing
  before public display or redistribution. USGS public-domain status is
  specifically stated for the United States; international reuse may require
  additional rights consideration.
- **Known limitation:** The official Feed Lifecycle Policy URL linked by the
  feed docs returned HTTP 404 on 2026-12-31. The direct official Copyrights
  and Credits page returned HTTP 403 from this environment; its official
  content was retrieved through a text-rendering proxy. Recheck both URLs
  immediately before P2-02 integration.
- **Unrestricted worldwide reuse:** P2-01 does not independently clear every
  ComCat record for unrestricted worldwide reuse. The approval remains
  technical and conditional; third-party contributor rights remain
  unresolved until separately reviewed.
- **Fallback:** Preserve usable cached data and label stale/unavailable state.
  Provider failure must not crash unrelated UI.
- **Consequences:** P2-02 may implement the adapter against the approved
  `all_day.geojson` contract. P2-02 must validate/missing values honestly,
  preserve source identity/timestamps/units/links, and use deterministic
  fixtures. P2-03 remains responsible for presentation, refresh/freshness,
  cache, attribution, and error states.
- **P2-02 implementation:** The adapter is provider-isolated under
  `src/app/data/usgs`, uses deterministic fixtures/tests, preserves source
  identity/links/contributor identity, and carries
  `rightsBoundary: CONDITIONAL_CONTRIBUTOR_REVIEW`. It does not activate live
  public display. P2-03 must enforce contributor-rights review before
  public-display activation.
- **P2-03 implementation:** Application lifecycle/UI integration uses the
  P2-02 adapter and a fail-closed publication policy. Default policy is
  `NO_PUBLICATION`; missing/unknown rights status fails closed. Explicit
  approval is testable only through a documented policy path. No production
  allowlist was invented. Live public display remains blocked until
  contributor-rights review is explicitly documented.
- **P2-03 acceptance:** Desktop integration/lifecycle behavior is verified
  with publication restriction. Owner desktop evidence confirmed live retrieval,
  rights-pending, manual refresh/count updates, disabled checkbox under default
  policy, fixture markers remaining visible, fixture marker selection, and
  fixture details. Live public USGS earthquake display remains blocked.
- **P2-04 rights follow-up:** A deferred formal milestone is defined for
  external contributor-rights evidence, source-specific approval, attribution/
  licensing conditions, and a tested approval mechanism. It is not a
  prerequisite for P3-01.

## ADR-006: P3-01 EONET and weather source decisions

- **Status:** **VERIFIED — research/approval only.**
- **Date:** 2027-01-01.
- **Context:** P3-01 independently evaluated NASA EONET and weather
  candidates against PULSE's zero-cost, browser, visualization, attribution,
  licensing, redistribution, reliability, and update requirements. No
  application source, dependency, API key, live integration, or test change
  was made.
- **EONET decision:** **APPROVED WITH CONDITIONS.** The v3 API is technically
  suitable for global natural-event visualization. It has no documented API
  authentication, CORS is verified with wildcard origin, and events/categories/
  sources/layers/GeoJSON endpoints are available. Live response headers showed
  a 60/min limit, but official docs did not document a quota. EONET's
  disclaimer says metadata/services are visualization/general information only
  and not official spatial/temporal extent. No explicit EONET API
  redistribution licence was found. NASA Images and Media guidelines apply
  to NASA images/media, not automatically to API metadata. Integration is
  conditional on explicit display/reuse rights review, third-party
  source/contributor rights review, preserved EONET/original-source links,
  attribution/disclaimer, conservative caching, geometry validation, and no
  emergency-warning authority claim.
- **Weather decision:** **APPROVED WITH CONDITIONS** for a two-part candidate
  architecture. MET Norway locationforecast is the viable zero-cost global
  current/forecast candidate, subject to MET attribution, CC BY 4.0/NLOD
  terms, unique User-Agent, request-cadence/caching, and forecast uncertainty.
  NOAA/NWS is a US-only supplemental observations/forecast/alerts candidate,
  subject to rechecking official disclaimer/terms, preserving attribution/
  links, User-Agent identification, and US-only scope.
- **Open-Meteo decision:** **INSUFFICIENT EVIDENCE.** The free API is
  technically capable and no key is required, but its current official terms
  explicitly limit the free API to non-commercial use. PULSE's intended
  commercial/non-commercial status is unresolved, and D-12 does not assume
  commercial use. A paid subscription is outside the zero-cost requirement.
  Re-evaluate only after owner classification and confirmation that the
  free tier remains available under current terms.
- **Global severe-weather gap:** MET Norway locationforecast provides
  current/forecast point data, not a global alert feed. The reviewed MET
  metalerts URL was unavailable/404. NWS is US-only. P3-01 therefore does not
  approve a global severe-weather-alert source.
- **Consequences:** P3-02 may consider isolated adapters only after owner
  review of these decisions. P3-02 must not begin as part of P3-01. EONET
  display/reuse rights remain an explicit gate. Open-Meteo is not approved.
  MET Norway and NWS remain candidates with conditions, not live integrations.

## ADR-007: P3-02 provider scope and activation boundaries

- **Status:** **ACCEPTED — roadmap clarification; implementation not started.**
- **Date:** 2027-01-01.
- **Context:** Owner explicitly selected MET Norway as PULSE's primary
  global weather provider and clarified P3-02 provider/activation boundaries.
- **Primary global weather provider:** MET Norway Locationforecast.
  Zero-cost/no API key; unique User-Agent required. Preserve MET Norway
  attribution and CC BY 4.0/NLOD conditions. Respect request cadence/caching.
  Distinguish observations, model-derived current values, and forecasts.
  Do not describe forecasts as official severe-weather alerts.
- **NWS:** Deferred optional US-only supplemental provider. Recheck official
  disclaimer/terms before any integration. NWS is not a P3-02 target.
- **Open-Meteo:** Excluded under the current decision. Do not integrate the
  free non-commercial-only API.
- **EONET:** Retain conditional approval. P3-02 may implement adapter,
  validation, normalization, fixture tests and UI presentation only under a
  fail-closed publication boundary. Unrestricted public live display/
  redistribution remains blocked pending explicit EONET metadata
  display/reuse rights and third-party source/contributor rights. Conditional
  approval does not grant publication rights.
- **Global severe-weather alerts:** No approved global provider. Keep outside
  P3-02 unless separately researched and approved.
- **USGS:** P2-03 remains VERIFIED — WITH PUBLICATION RESTRICTION. Public live
  USGS records remain blocked. P2-04 remains deferred and is not a P3-02
  prerequisite.
- **Consequences:** P3-02 scope is MET Norway primary global weather plus
  EONET natural-event implementation under EONET's fail-closed publication
  boundary. NWS remains deferred, Open-Meteo excluded, global alerts excluded,
  and USGS public display blocked. P3-02 implementation requires explicit
  owner start authorization.
- **Master-specification conflict for owner review:** The master specification
  still lists Open-Meteo in Version 1 and D-05 initially directs the owner to
  confirm whether Open-Meteo's current license permits intended use.
  P3-01 current supporting decision found the free API is explicitly
  non-commercial-only and PULSE's commercial/non-commercial status is
  unresolved, so current P3-02 scope excludes Open-Meteo. The master
  specification is authoritative but this task did not modify it. Owner
  approval is required before changing the master specification's Open-Meteo
  wording or D-05 direction.

## ADR-003: Globe technology and Phase 1 visual architecture

- **Status:** **P1-01 verified with bounded approvals; P1-03 separately
  authorized and verified; P1-04 IMPLEMENTED — NOT VERIFIED with desktop
  verification owner accepted on 2026-12-31 and mobile verification deferred.**
- **Date:** 2026-12-26.
- **Owner review:** 2026-12-27.
- **Context:** P1-01 compared the master specification's Globe.GL baseline
  with direct Three.js and CesiumJS. No application source or dependency was
  changed.
- **Options considered:** Globe.GL with its React wrapper; direct Three.js;
  CesiumJS. No additional candidates were needed because the specified
  baseline meets the currently known globe requirements.

| Criterion | Globe.GL + React wrapper | Direct Three.js | CesiumJS |
| --- | --- | --- | --- |
| Visual quality | High potential; final Earth treatment **UNMEASURED** and depends on a separately licensed local asset or procedural material. | Maximum visual freedom; PULSE-quality result **UNMEASURED** and must be built. | Strong geospatial rendering; PULSE visual fit **UNMEASURED**, with imagery/terrain assets separately sourced. |
| Customization | Globe layers, accessors, custom layers, and Three.js material access; sufficient for current scope. | Highest control over geometry, shaders, and interaction; more code to own. | High geospatial and scene customization; broader surface area than currently needed. |
| Rendering performance | **MEASURED** only in the single-machine prototype below; corrected captures found 11 calls for 5,000 particles, 3 for merged points, and 5,002 for unmerged points. See the follow-up evidence. | **UNMEASURED**; no benchmark run. | **UNMEASURED**; no benchmark run. |
| React compatibility | Dedicated `react-globe.gl` wrapper. Its `react-kapsule` integration invokes the component destructor on unmount. | No React integration in Three.js core; create and dispose the scene through a React effect or add a separate renderer abstraction. | Imperative `Viewer` fits a React-owned container/effect; no React wrapper was evaluated. |
| Geographic functionality | Spherical latitude/longitude layers and camera utilities; not a full terrain/GIS engine. | No globe or geographic data model built in; coordinate conversion and interaction are application code. | Rich WGS84, terrain, imagery, entities, and 3D Tiles functionality. |
| Mobile suitability | 375×812 **emulated viewport MEASURED** on the desktop test machine; actual mobile hardware **UNMEASURED**. | **UNMEASURED** on this project. | **UNMEASURED** on this project. |
| Accessibility/fallback | WebGL markers need a semantic React event list and non-WebGL fallback. | Same requirement; all interaction and fallback behavior is application-owned. | Same requirement; globe entities are not a substitute for semantic event controls. |
| License/zero-cost | MIT for Globe.GL and the React wrapper. No hosted service is required if imagery is local/procedural. | MIT. No hosted service is required if imagery is local/procedural. | Apache-2.0. Cesium ion's $0 Community plan is “Evaluation Only” and “Individual use only”; do not rely on it for public PULSE imagery or terrain. |
| Maintenance observed 2026-12-26 | Globe.GL 2.46.2 commit dated 2026-08-22; React wrapper 2.38.0 commit dated 2026-05-16. GitHub Releases has no Globe.GL releases. Recheck before adoption. | Three.js r188 released 2026-12-21; repository activity observed through 2026-12-26. | CesiumJS 1.148.1 released 2026-12-02; repository activity observed through 2026-12-23. |
| Implementation complexity | Lowest for this scope; introduces wrapper and transitive dependencies that still need a version/license review. | Highest for a presentational globe: geometry, picking, camera, resize, and cleanup are ours. | Highest integration and asset/configuration burden for capabilities not currently required. |
| Long-term extensibility | Adequate for current event layers; built on Three.js and exposes custom layers. | Maximum control if Globe.GL proves inadequate. | Best fit if PULSE later needs serious terrain, streamed 3D Tiles, or advanced GIS. |

- **Library approval:** Globe.GL with `react-globe.gl` is provisionally
  approved as the Phase 1 rendering-library baseline. This is not approval
  for a dependency addition, application code, or implementation. Recheck
  versions, compatibility, license notices, and the dependency tree before
  adoption.
- **Development approach:** Desktop-first development is approved. Mobile
  usability remains a final-release requirement. Dedicated mobile testing
  and phone-specific correction occur in the later mobile phase.
- **Marker-method approval:** The owner authorized P1-04 to use particle
  markers with replaceable custom screen-space candidate picking and explicit
  disambiguation. Keep the picker inside `GlobeView`; application state remains
  authoritative for selected event identity. Do not arbitrarily choose among
  exact-overlap events; offer an event chooser. Physical-phone verification
  is deferred to the dedicated mobile phase.
- **Implementation approval at P1-01 closeout:** Not granted at that time.
  The owner separately authorized the bounded P1-03 implementation on
  2026-12-31; that authorization did not include markers, picking, or P1-04.
  The owner separately authorized P1-04 fixture-based event exploration on
  2026-12-31. P1-04 implementation is complete. Desktop verification is
  **VERIFIED — OWNER ACCEPTED** on 2026-12-31. Mobile verification is deferred.
  Reconsider the method if acceptance criteria fail or
  measured target-device tests show it is unsuitable.
- **Proposed visual direction:** Keep the Earth dominant in a calm,
  dark-first intelligence interface. Use local fixture records only, with an
  explicit fixture label, category controls, event list/details, and a
  responsive timeline. This does not finalize design tokens or approve an
  Earth texture.
- **Zero-cost boundary:** Bundle a procedural or separately verified
  free-to-use local Earth asset. Do not configure Cesium ion, hosted globe
  imagery, proprietary tiles, or an unapproved tile endpoint. OpenStreetMap
  data being free does not make its tile service unrestricted: its official
  policy disallows offline/bulk tile use and provides best-effort service
  without an SLA. An asset's license, attribution, size, and hosting remain
  a separate gate.
- **Trade-offs and limits:** Globe.GL abstracts common globe and point work
  but has lower observed release cadence than Three.js and CesiumJS. Merged
  cylinder points disable their built-in individual click/hover callbacks;
  unmerged cylinders retain them but scale poorly in the measured 5,000-point
  test. The particle layer offers a selectable point-set alternative, with
  exact screen overlaps still ambiguous. See the measured follow-up below.
  MIT notices and Apache-2.0 notice/NOTICE and modification-marking
  requirements must be preserved as applicable; audit the selected
  transitive dependency tree before adding it. All three options require an
  accessible HTML event-list alternative and a useful non-WebGL fallback.
- **Implementation boundary:** P1-01 is complete as a research and decision
  task. The library choice and provisional desktop marker method do not
  approve implementation. P1-02 separately records the no-external-asset
  choice for the initial globe; optional geographic assets remain deferred.

### Performance evidence (Globe.GL disposable prototype)

**MEASURED** on one Apple M5 MacBook (8-core GPU; `navigator.hardwareConcurrency`
reported 10), macOS 27.0.1, VS Code 1.151.1 integrated browser
(Electron 43.8.13 / Chrome 150.0.7871.250), WebGL renderer
`ANGLE (Apple, ANGLE Metal Renderer: Apple M5)`. Desktop viewport was
1024×768 at DPR 2. A 375×812 viewport at DPR 1 was emulated in the same
desktop browser; this is not a phone test. The disposable Vite prototype used
Globe.GL 2.46.2, deterministic local coordinates, `pointsMerge(false)`,
selectable point cylinders with 0.12-degree radius and 0.015 globe-radius
altitude, point resolution 6, no labels, no Earth texture, and no external
requests.
After a 1.5-second warm-up, requestAnimationFrame intervals were sampled for
5 seconds. The interval cadence is browser scheduling, not a GPU-completion
measurement; results are not generalized beyond this environment.

| Viewport | Fixture markers | Median / p95 frame interval | Render calls / triangles in sampled frame |
| --- | ---: | ---: | ---: |
| 1024×768 desktop | 1,000 | 16.70 / 17.70 ms | 1,001 / 31,920 |
| 1024×768 desktop | 5,000 | 16.70 / 17.60 ms | 5,001 / 127,920 |
| 375×812 emulated | 1,000 | 16.70 / 17.30 ms | 725 / 25,296 |
| 375×812 emulated | 5,000 | 16.70 / 16.80 ms | 3,622 / 94,824 |

The observed intervals were near the browser's 60 Hz cadence, but do not
prove spare GPU capacity or acceptable performance on low-end/mobile devices.
Actual mobile hardware, texture/lighting cost, interaction latency, context
loss, accessibility, memory under sustained use, and Three.js/CesiumJS
comparisons are **UNMEASURED**. The prototype was disposable and was not
copied into PULSE.

**Measurement correction:** The first prototype layout was later found to
have a canvas larger than its globe stage. Its render-call counters above are
superseded by the explicitly sized follow-up captures below. Its frame
intervals remain browser scheduling observations, not GPU timings.

### Marker rendering and selection follow-up

**Approval boundary:** On 2026-12-27 the project owner provisionally approved
Globe.GL with `react-globe.gl` as the library baseline, provisionally approved
particle markers with custom screen-space picking for desktop evaluation, and
approved desktop-first development. The separate P1-03 implementation
approval on 2026-12-31 did not authorize marker selection or P1-04.
P1-04 was authorized on 2026-12-31 and is overall IMPLEMENTED — NOT VERIFIED.
Desktop verification is **VERIFIED — OWNER ACCEPTED** on 2026-12-31.
Mobile verification is deferred. The owner reports that the P1-03 globe
works smoothly on a physical Android device; that report does not verify the
custom picker. Mobile usability remains a release requirement.

**Verified API behavior:** Globe.GL documents `pointsMerge(true)` as merging
point meshes for rendering efficiency; its built-in point click and hover
callbacks work only when merging is disabled. The particle layer represents
each set as Three.js `Points`, with size and color set per group, and provides
`onParticleClick`. The hex-bin layer can return the events grouped into an
aggregate on click, but is an aggregation interaction, not a way to
distinguish events at the same coordinate. These API behaviors were checked
against the [Globe.GL points documentation](https://globe.gl/#points-layer),
[particles documentation](https://globe.gl/#particles-layer), and
[hex-bin documentation](https://globe.gl/#hex-bin-layer).

**MEASURED environment and method:** One Apple M5 MacBook with 8-core GPU,
macOS 27.0.1, VS Code 1.151.1 integrated browser (Electron 43.8.13 / Chrome
150.0.7871.250), WebGL via ANGLE/Metal; viewport 1024×768 CSS pixels at DPR 2.
The globe stage was 695×522 CSS pixels (canvas backing buffer 1389×1044).
Globe.GL 2.46.2 and deterministic local fixtures were used, with no imagery,
labels, external requests, or production dependencies. Structural counters
were sampled over 60 rendered frames after each mode/data update. The reported
`renderer.render()` duration is synchronous CPU-side time only; it is not GPU
execution time. No requestAnimationFrame cadence is treated as a performance
result.

| Markers | Layer | Draw calls / frame | Triangles / frame | Rendered points | Geometries | `render()` CPU median / p95 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1,000 | Particles, category + test-target sets | 11 | 7,920 | 1,000 | 11 | 0.10 / 0.20 ms |
| 1,000 | Points, unmerged cylinders | 1,002 | 31,920 | 0 | 3 | 1.40 / 1.60 ms |
| 1,000 | Points, merged cylinders | 3 | 31,920 | 0 | 3 | 0.10 / 0.20 ms |
| 5,000 | Particles, category + test-target sets | 11 | 7,920 | 5,000 | 12 | 0.10 / 0.20 ms |
| 5,000 | Points, unmerged cylinders | 5,002 | 127,920 | 0 | 3 | 8.00 / 8.70 ms |
| 5,000 | Points, merged cylinders | 3 | 127,920 | 0 | 3 | 0.10 / 0.20 ms |

The prototype used four category groups plus five single-marker groups to
make its controlled targets visible; production would not need those five
test-target groups, so these particle draw-call counts are not a production
category-only benchmark. Geometry counts are renderer resource counts, not
marker counts. A one-geometry difference between particle captures was
observed across dataset updates; its cause was not isolated. CPU render
timings reflect JavaScript/driver submission only, not GPU completion or
sustained frame quality.

**MEASURED filter/update cost:** With 5,000 particle fixtures, changing the
category to Civic retained 1,249 events and took 0.40 ms for filtering plus
the Globe.GL data setter. Applying the 50% timeline window then retained 624
events and took 0.30 ms. For each change, 60 subsequent frames retained 3
draw calls; `render()` CPU median/p95 was 0.10/0.10 ms after category change
and 0.10/0.20 ms after timeline change. These timings cover this prototype's
synchronous filtering/setter and renderer call only; garbage collection,
React scheduling, mobile hardware, and production visual effects are
**UNMEASURED**.

**MEASURED desktop-pointer selection:** Playwright-generated mouse input was
used in the same integrated browser; it was not hand-operated desktop testing.
Each mode/count ran 50 trials (10 each for an isolated marker, both members
of a 0.25° close pair, and both events at the exact same coordinate). The
pointer settled over each target for 250 ms before the click. Callback
response is measured from the click event to the selection handler; it is not
end-to-end perceived latency.

| Layer / method | 1,000 markers | 5,000 markers | Handler response median / p95 |
| --- | --- | --- | --- |
| Particles with `onParticleClick` | 40 hit, 10 wrong, 0 missed | 40 hit, 10 wrong, 0 missed | 13.0 / 18.9 ms; 12.7 / 18.2 ms |
| Unmerged point cylinders with built-in callback | 40 hit, 10 wrong, 0 missed | 0 hit, 0 wrong, 50 missed | 10.6 / 20.0 ms; no callback latency for 5,000 |
| Merged points plus prototype screen-nearest fallback | 40 hit, 10 wrong, 0 missed | 40 hit, 10 wrong, 0 missed | 1.1 / 1.3 ms; 3.2 / 3.7 ms |

For each layer, the 10 wrong picks were all attempts to select the second
event at the exact-overlap coordinate; the first event was selected instead.
The merged-points fallback is custom prototype code, not Globe.GL picking: it
projects filtered events, selects the nearest front-facing marker within 18
CSS pixels, and loops through the visible fixture set. It cannot distinguish
the same exact overlap by screen position. In the 5,000-unmerged test, the
automated canvas hover state remained unset after the 1.8-second dataset
settle and 250 ms pointer settle; a further 500 ms pointer settle after a
2.2-second warm-up also did not acquire hover. This is a measured failure in
this test environment, not proof of universal failure on all devices.

**Approved provisional method:** Use the particle layer for the first
selectable event markers and group data into a small number of visual
categories. In the provisional custom mode, project eligible visible
particles to CSS-pixel coordinates on pointer release, exclude far-side
markers, suppress selection after drags/cancelled gestures, and use a chooser
for ambiguous candidates, including exact overlaps. Do not let the picker
own application selection state: it returns an event ID to the application.
Keep the picker replaceable within `GlobeView`. Do not use thousands of
unmerged cylinders as the primary layer. Keep filters, timeline, selected ID,
and normalized events outside the renderer; update particle data without
recreating the globe. The semantic event list remains the keyboard and
accessible selection alternative. Automated desktop checks are limited
examples, not a repeated accuracy study; custom-picker touch behavior remains
**UNMEASURED**. For dense clusters, expose contained events through an
accessible chooser/list rather than pretending coincident markers are
individually pickable.

**Expected scale and touch status:** The master specification sets no numeric
expected marker count. It requires zero/one/many fixtures, representative
volumes, and avoiding thousands of expensive DOM markers. The 1,000 and 5,000
datasets are exploratory stress probes, not an inferred product target. The
owner reported physical Android results for the built-in particle picker at
precision 2.0: isolated target 8/10; close amber target 3 correct and 9 wrong,
with all wrong picks selecting violet. Those results are not tests of the
custom screen-space picker. Custom-picker phone accuracy, latency, drag
suppression, rotation, and multi-finger behavior remain **UNMEASURED**. The
disposable prototype remains available on the same Wi-Fi at
`http://10.218.46.107:4178/`. Connect the phone to the same Wi-Fi, choose
Particles, 1,000 events, All categories, and Timeline 100%; select an expected
target, start a trial, and test the custom mode. Use the chooser where shown
and share “Copy trial log” output. If the address changes, rediscover the
host's LAN IPv4 address. No public port forwarding was configured. Preserve
the prototype and its server until the project owner explicitly authorizes
cleanup.

**Limited desktop custom-picker observations:** In the VS Code integrated
browser on macOS (Chrome 150, 1024×768 CSS pixels, DPR 2), one automated mouse
click selected the isolated target; one exact-overlap click offered both
events and selecting the intended red event recorded a hit; one close-pair
click offered the intended amber event and selecting it recorded a hit. A
geometric probe accepted the near-side center marker and excluded its
far-side counterpart at the same projected position. These are individual
desktop checks only. They do not establish repeatability, touch usability,
drag suppression, multi-finger behavior, or production performance. One
follow-up drag script did not complete its assertion after its test
coordinates became stale; drag suppression remains unverified.

### Official research sources

- Globe.GL [API](https://globe.gl/) · [points layer](https://globe.gl/#points-layer) · [particles layer](https://globe.gl/#particles-layer) · [hex-bin layer](https://globe.gl/#hex-bin-layer) · [repository and MIT license](https://github.com/vasturiano/globe.gl) · [observed 2.46.2 commit](https://github.com/vasturiano/globe.gl/commit/6820a9c794bddde8e842bb203eaa698f6ed7adfe)
- Three.js [Points](https://threejs.org/docs/pages/Points.html) · [Raycaster](https://threejs.org/docs/pages/Raycaster.html)
- React integration: [react-globe.gl](https://github.com/vasturiano/react-globe.gl) · [react-kapsule lifecycle source](https://github.com/vasturiano/react-kapsule/blob/master/src/index.js)
- Three.js [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) · [WebGL 2 capability check](https://threejs.org/docs/pages/WebGL.html) · [OrbitControls](https://threejs.org/docs/pages/OrbitControls.html) · [MIT license and repository](https://github.com/mrdoob/three.js) · [r188 release](https://github.com/mrdoob/three.js/releases/tag/r188)
- CesiumJS [Viewer API](https://cesium.com/learn/cesiumjs/ref-doc/Viewer.html) · [point collections](https://cesium.com/learn/cesiumjs/ref-doc/PointPrimitiveCollection.html) · [quickstart and Ion token setup](https://cesium.com/learn/cesiumjs-learn/cesiumjs-quickstart/) · [Ion pricing and usage rights](https://cesium.com/platform/cesium-ion/pricing/) · [Apache-2.0 repository](https://github.com/CesiumGS/cesium) · [1.148.1 release](https://github.com/CesiumGS/cesium/releases/tag/1.148.1)
- [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/)

## Decision record template

```text
ADR ID:
Title:
Status: PROPOSED / ACCEPTED / REJECTED / SUPERSEDED
Context:
Options considered:
Decision:
Reasons:
Trade-offs:
Date:
```
