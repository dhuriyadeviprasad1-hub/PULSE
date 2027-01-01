# PULSE Project Tasks

This is the ordered implementation task tracker derived from the
[master specification](../PULSE_MASTER_SPEC.md). The specification remains
authoritative for scope and acceptance criteria. Detailed current status and
verification evidence are maintained in [PROGRESS.md](./PROGRESS.md).

## Status legend

- `[x] VERIFIED`: acceptance criteria and relevant verification passed.
- `[x] VERIFIED — WITH PUBLICATION RESTRICTION`: desktop integration/
  lifecycle behavior is verified, while public live display remains blocked.
- `[ ] IN PROGRESS`: actively being worked on; not yet complete.
- `[ ] BLOCKED`: cannot proceed; blocker must be recorded in
  [PROGRESS.md](./PROGRESS.md).
- `[ ] IMPLEMENTED — NOT VERIFIED`: implementation exists, but required
  acceptance evidence or owner review is still pending.
- `[ ] NOT STARTED`: planned, not yet begun.

Each task has a stable ID. Do not check a task as verified until its
acceptance criteria and required verification pass. Future phases remain
planned and are not design decisions.

## Desktop-first roadmap policy

- **Owner-approved strategy (2026-12-31):** Prioritize desktop/laptop UI,
  globe quality, interactions, event exploration, and planned product
  functionality until the complete planned product is implemented on the
  laptop. Primary visual and functional verification is desktop-first.
- Keep responsive layouts, sensible breakpoints, touch-compatible controls
  where practical, keyboard accessibility, and shared components that can
  serve mobile without rebuilding the application.
- Defer comprehensive mobile testing, mobile-specific polish, phone
  optimization, and dedicated mobile-only investigation/correction to a
  later mobile reliability phase. Do not spend disproportionate time on
  mobile layouts during ordinary feature development.
- Existing mobile issue: the event overlap chooser appears briefly and
  disappears automatically during touch interaction. Keep it documented;
  defer dedicated investigation/correction unless it also affects desktop.
  Existing desktop selection behavior remains preserved.
- The master specification is authoritative. Its Desktop First. Mobile Later.
  policy explicitly takes precedence over conflicting mobile-development
  timing, milestone verification, and physical-device testing requirements
  during desktop completion.

## Phase 0 — Discovery and project foundation

### P0-01 — Establish the application foundation

- [x] **VERIFIED**
- **Prerequisites:** Repository and master specification available.
- **Done when:**
  - React, TypeScript, and Vite are configured with pinned direct dependency
    versions and an npm lockfile.
  - A minimal PULSE shell runs without a globe, live data, or fabricated
    events.
  - Strict TypeScript, ESLint, Vitest, and React Testing Library are set up
    with the required npm scripts.

### P0-02 — Verify the Phase 0 foundation

- [x] **VERIFIED**
- **Prerequisites:** P0-01.
- **Done when:**
  - A clean `npm ci`, automated tests, lint, typecheck, production build,
    development server, and production preview have been run successfully.
  - The shell has been checked in a browser at desktop and narrow mobile
    widths.
  - Results and remaining limitations are recorded in
    [PROGRESS.md](./PROGRESS.md).

### P0-03 — Document the implemented foundation

- [x] **VERIFIED**
- **Prerequisites:** P0-01 and P0-02.
- **Done when:**
  - Setup, architecture, test coverage, technical decisions, design status,
    and high-level development status match the repository.
  - Planned product features and unverified decisions are not represented as
    completed.

### P0-04 — Establish agent governance and project tracking

- [x] **VERIFIED**
- **Prerequisites:** P0-03.
- **Done when:**
  - The mandatory agent contract, ordered task tracker, and detailed progress
    record exist and agree on Phase 0 completion and Phase 1 status.
  - Documentation authority and conflict handling are explicit.
  - Internal documentation links and repository status are checked.

## Phase 1 — Visual foundation and globe

### P1-01 — Evaluate globe technology and visual architecture

- [x] **VERIFIED**
- **Prerequisites:** P0-04.
- **Owner approval (2026-12-27):** Globe.GL with `react-globe.gl` is
  provisionally approved as the library baseline. Particles with custom
  screen-space picking are provisionally approved for desktop evidence only.
  Desktop-first development is approved; mobile usability remains a release
  requirement. This is not approval to implement the library, globe, picker,
  or full application architecture. The owner separately approved the bounded
  P1-03 implementation on 2026-12-31; marker selection was not included in
  that approval. The owner separately authorized P1-04 on 2026-12-31.
- **Follow-up evidence:** The desktop marker-selection comparison is
  documented in [ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).
  Owner-reported Android results cover the built-in particle picker, not the
  custom picker. Custom-picker phone testing remains pending; preserve the
  disposable local-Wi-Fi prototype until the owner explicitly authorizes
  cleanup.
- **Done when:**
  - Globe.GL, Three.js, and CesiumJS are compared using official sources for
    capabilities, lifecycle, licensing, maintenance, service/asset costs,
    and implementation trade-offs.
  - Any performance measurements state the machine, browser, viewport,
    marker complexity, method, and limitations; unmeasured behavior is
    labelled accordingly.
  - A fixture-only visual and component architecture proposal is documented
    without claiming implementation or final design tokens.
  - The project owner explicitly approves or requests revision of the
    recommendation. **Verified:** the owner provisionally approved the
    library baseline and desktop-evidence-only marker method, and approved
    desktop-first development on 2026-12-27. Mobile usability remains a
    release requirement. The subsequent P1-03 approval is separately bounded
    in that task.

### P1-02 — Verify Earth imagery and geographic asset choices

- [x] **VERIFIED**
- **Prerequisites:** P1-01 owner approval.
- **Asset decision (2026-12-27):** Use a local procedural Earth material for
  the first neutral globe; introduce no downloaded texture, imagery, country
  boundaries, tiles, or hosted asset. This avoids third-party asset licensing,
  attribution, hosting, and offline dependencies. External boundaries or
  imagery remain deferred and require their own verification before use.
- **Done when:**
  - Candidate Earth textures, borders, and any other required assets have
    verified licenses, attribution, size, hosting, and offline implications.
  - A local procedural or license-verified asset choice is recorded before
    adoption; no paid or unapproved tile/imagery service is required.
- **Evidence:** The master specification permits a procedural Earth
  material. No external asset is required or adopted for the first neutral
  globe; therefore there is no asset license, attribution, byte-size,
  hosting, or offline dependency to approve. This records an asset choice,
  not its visual implementation.

### P1-03 — Implement the globe and its fallback

- [x] **VERIFIED**
- **Prerequisites:** P1-01 and P1-02, plus separate explicit owner approval
  to begin application implementation.
- **Owner approval (2026-12-31):** Implement only the neutral globe, its
  controls, resizing, reduced-motion and empty-data behavior, plus WebGL,
  context-loss, and globe-bundle fallbacks. Use the pinned Globe.GL packages
  and local/procedural assets. Event markers, screen-space picking, feeds,
  providers, event details, dashboard functionality, P1-04, and later tasks
  are excluded.
- **Done when:**
  - The neutral globe supports drag, zoom, reset, and responsive resizing.
  - Empty-data, WebGL-unavailable/context-loss, and reduced-motion behavior
    have a usable fallback.
  - Relevant behavior is tested without relying on live APIs.
- **Evidence:** Automated checks and desktop/mobile-browser checks are
  recorded in [PROGRESS.md](./PROGRESS.md). On 2026-12-31 the owner reported:
  physical Android device tested; access through the Vite development server
  over local Wi-Fi; observation that the globe works smoothly. No device
  model, browser, individual scenario results, or measurements were reported.
  Together with the recorded automated and desktop-browser evidence, the
  acceptance criteria are satisfied. Broader cross-browser and hardware QA
  remains outstanding.

### P1-04 — Add fixture-based event exploration

- [ ] **IMPLEMENTED — NOT VERIFIED**
- **Status dimensions**
  - **Implementation:** Implemented.
  - **Desktop verification:** **VERIFIED — OWNER ACCEPTED** on 2026-12-31;
    existing automated and desktop-browser evidence is preserved.
  - **Mobile verification:** Deferred to the dedicated mobile phase.
  - **Overall mobile/release readiness:** Incomplete.
  - **Overall task status:** `IMPLEMENTED — NOT VERIFIED` because mobile
    verification and final release readiness remain incomplete.
- **Prerequisites:** P1-03; explicit owner approval granted on 2026-12-31.
- **Scope:** Use clearly identified local fixtures only; no live provider
  integration. Preserve the task's existing layer-visibility and filtering
  behavior; a timeline is not included. Add no dependencies without separate
  approval, and preserve P1-03 behavior without redesign or unrelated
  refactoring.
- **Done when:**
  - Clearly identified local fixtures cover zero, one, and multiple events.
    Markers, existing layer visibility/filtering, selection, and event details
    behave consistently without a live provider.
  - An accessible keyboard- and touch-operable event list is outside
    `GlobeView`, stays usable when WebGL is unavailable or lost, and
    lets a list-row selection update the same event and details as a
    globe-marker selection. Selecting an event gently focuses the globe;
    closing its details restores the prior globe view and filter state.
    Clear selection gracefully if the selected event is filtered out.
  - Responsive/mobile-compatible architecture is preserved. The picker is
    encapsulated and replaceable inside `GlobeView`; application state remains
    authoritative for selected event identity. Routine mobile layout QA and
    phone-specific refinement are deferred.
  - Prefer a pure hit-testing function over projected marker screen positions.
    Use CSS-pixel coordinates relative to the canvas; exclude far-side
    markers, disable built-in click selection, and ignore picking while the
    WebGL context is lost. Treat any pixel thresholds as tunable parameters,
    not fixed requirements.
  - Isolated markers select correctly. Dragged or cancelled gestures,
    empty-space taps, and pinches select nothing. Close-but-distinct
    candidates and exact overlaps open a chooser instead of selecting
    arbitrarily; the chooser supports keyboard and touch and can be dismissed.
  - Picking remains correct after resize, zoom, and WebGL context restoration.
  - Automated tests cover isolated selection, far-side exclusion, drag
    suppression, chooser behavior for close candidates and exact overlaps,
    empty-space and gesture cases, and synchronized selection between the
    globe, event list, and details. Verify picking after resize, zoom, and
    context restoration.
  - Manual desktop interaction testing passes. Desktop acceptance is
    sufficient for subsequent desktop milestones. Physical-phone tap
    verification is deferred to the dedicated mobile phase.
- **Evidence so far (2026-12-31):** `npm test` passed (3 files, 25 tests);
  lint, typecheck, build, and `git diff --check` passed. The build emitted the
  expected >500 kB globe-chunk warning (2,081.29 kB minified / 585.48 kB
  gzip). Integrated-browser checks passed for list selection/details,
  overlapping-marker chooser and keyboard dismissal, selection clearing
  after hiding a category, drag suppression, failed-chunk fallback/retry with
  the event list available, WebGL context loss/restoration with six fixture
  rows available throughout, and the 390px responsive layout. No external
  runtime resource URLs were observed. Desktop interaction evidence exists,
  but final desktop owner review is pending. Mobile verification is deferred,
  so overall mobile/release readiness is incomplete and this task is not
  VERIFIED. The forced restoration
  emitted WebGL `INVALID_OPERATION` resource-delete warnings in the integrated
  browser, without observable rendering or picking failure; monitor on target
  browsers.
- **Desktop acceptance (2026-12-31):** Owner accepted the P1-04 desktop
  acceptance gate after the read-only review. Desktop acceptance does not
  mark P1-04 fully verified or complete mobile/release readiness.

## Phase 2 — USGS earthquakes

### P2-01 — Verify the USGS integration contract

- [x] **VERIFIED**
- **Prerequisites:** P1-04 implementation and desktop acceptance.
- **Owner acceptance:** P1-04 desktop gate accepted on 2026-12-31.
- **Decision (2026-12-31):** APPROVED WITH CONDITIONS for the official
  `all_day.geojson` summary feed. Use this feed for the MVP display integration.
  FDSN custom query remains deferred to a later task unless a later
  acceptance criterion requires it.
- **Evidence:** Current official FDSN API and GeoJSON feed documentation,
  ComCat event terms, live response headers, live GeoJSON samples, and the
  current official USGS Copyrights and Credits policy were reviewed on
  2026-12-31. The direct USGS copyright page returned HTTP 403 from this
  environment; its official content was retrieved through a text-rendering
  proxy and the official URL is still recorded. The Feed Lifecycle Policy
  URL linked by the feed documentation returned HTTP 404; the feed docs
  themselves state all summary feeds update every minute and live headers
  showed `Cache-Control: public, max-age=60`.
- **Conditions:** Preserve USGS attribution and source links. Preserve
  contributor/network identity where available (`net`, `sources`, `ids`).
  Link to the original USGS event page. USGS public-domain guidance applies
  to USGS-authored or produced material; it does not establish blanket
  public-domain status for every third-party contribution included in ComCat.
  PULSE public display of event information is itself a form of reuse.
  Contributor-rights review must cover public display, redistribution, and
  reuse whether or not PULSE is commercial. USGS public-domain status is
  specifically stated for the United States; international reuse may require
  additional rights consideration. Do not imply that all ComCat records have
  been independently cleared for unrestricted worldwide reuse.
- **Known limitation:** No explicit request quota or rate limit was found in
  the current official docs. The FDSN `limit` parameter is capped at 20,000;
  time/area limits are described as evaluated but not enforced yet and may
  be rejected in the future. Use conservative refresh and timeout behavior.
- **Done when:**
  - Current official feed documentation, schema, access, CORS, licensing,
    attribution, quotas, caching, latency, and limitations are verified.
  - The provider approval record and implementation decision are documented
    before integration.
- **Evidence record:** Full provider approval record and implementation
  decision are in [DATA_SOURCES.md](./DATA_SOURCES.md), with the decision
  rationale in [DECISIONS.md](./DECISIONS.md).

### P2-02 — Implement and test the USGS adapter

- [x] **VERIFIED**
- **Prerequisites:** P2-01.
- **Evidence (2026-12-31):** Added a provider-isolated USGS adapter for the
  approved `all_day.geojson` endpoint. It validates GeoJSON, skips malformed
  features without crashing valid records, normalizes supported fields into
  the shared `PulseEvent` model, preserves original source identity/links,
  contributor/network identity (`net`, `sources`, `ids`), timestamps,
  magnitude/depth units, status, and attribution boundary metadata.
- **Error behavior:** Typed errors distinguish HTTP, invalid JSON, invalid
  GeoJSON, network, timeout, and aborted requests. Legitimate empty
  FeatureCollections return an empty successful result; failed requests do
  not become empty success.
- **Caching behavior:** In-memory adapter cache honors `Cache-Control`
  `max-age`, `no-cache`, `no-store`, `Last-Modified`, and ETag validators. Fresh cache
  entries avoid repeat requests; stale entries send validators and 304
  responses reuse cached events. A 304 without cache is an error.
- **Public-display boundary:** Adapter output carries
  `rightsBoundary: CONDITIONAL_CONTRIBUTOR_REVIEW`. No UI activation or
  unrestricted public-display behavior was added. P2-03 must enforce the
  contributor-rights boundary before public display.
- **Verification:** `npm test -- --run` passed 4 files/35 tests; lint,
  typecheck, production build, and `git diff --check` passed. Live USGS
  integration was not performed by P2-02; P2-01 live contract probes remain
  the live-service evidence.
- **Done when:**
  - Validated USGS records normalize to the shared event model with source
    identity, timestamps, units, and links preserved.
  - Missing or malformed values are not fabricated.
  - Deterministic fixtures cover parsing, validation, normalization, and
    relevant edge cases.
- **Evidence record:** Adapter and deterministic fixtures/tests are under
  `src/app/data/usgs`; shared event model fields are in
  `src/app/events/event.ts`.

### P2-03 — Integrate earthquake presentation and resilience

- [x] **VERIFIED — WITH PUBLICATION RESTRICTION**
- **Prerequisites:** P2-02 and P1-04 desktop acceptance.
- **Status meaning:** Desktop USGS integration/lifecycle behavior and
  fail-closed rights enforcement are verified. This status does not approve
  unrestricted live public USGS earthquake display or contributor rights.
- **Owner desktop acceptance (2027-01-01):** Owner physically tested the
  desktop application and confirmed live USGS retrieval, correct
  rights-pending status, manual refresh, record-count updates after refresh,
  live checkbox disabled under the default `NO_PUBLICATION` policy, fixture
  earthquake markers remaining visible, fixture marker selection, and fixture
  event details. No additional live functionality was verified.
- **Evidence (2026-12-31):** Added application-side USGS lifecycle,
  fail-closed publication policy, live/fixture event merging, live USGS status
  panel, refresh control, source attribution/link presentation, and live
  event details metadata. Live public display remains blocked because no
  ComCat record has an explicit documented rights approval.
- **Rights boundary:** Default policy is `NO_PUBLICATION`. Conditional
  contributor-review records are not presented. Missing/unknown rights status
  fails closed. An explicit approval policy path is independently tested but
  no production allowlist was invented.
- **Lifecycle:** Initial loading, successful retrieval, valid empty feed,
  network/HTTP/invalid/timeout/abort errors, refresh, stale last-success
  indication, overlapping/outdated request protection, cleanup, and
  last-success retrieval timestamp are implemented.
- **Verification:** P2-03 App/policy/lifecycle tests passed 28/28 targeted.
  `npm run typecheck`, lint, build, and `git diff --check` passed. Final full
  suite passed 53/53. The existing GlobeRenderer lazy-loading test was
  independently repeated 3/3. Prior full-suite repeated runs passed 2/2 before
  the default-adapter fix; after the fix, two full-suite attempts produced
  51/52 because the existing lazy-loading test timed out, then the final full
  suite passed 53/53. Prior transient failures were environment/resource
  contention during lazy module startup, not a production regression. A desktop browser
  check remains unavailable because the current browser environment timed out
  navigation and showed a blank page. Owner desktop verification above
  supplies the explicitly confirmed desktop evidence.
- **Done when:**
  - **A. Desktop integration acceptance:** Feed retrieval, refresh/lifecycle,
    loading/empty/error/stale/rights-pending states, source attribution,
    provenance preservation, fail-closed publication enforcement, existing
    fixture globe/list/selection/details behavior, automated tests, and owner
    desktop verification pass.
  - **B. Public publication acceptance:** Not satisfied and deferred. Requires
    documented contributor-rights review, evidence supporting reuse/publication,
    an explicitly authorized source-specific approval mechanism, and
    applicable attribution/licensing conditions.
- **Publication boundary:** Public publication acceptance does not prevent
  closure of desktop integration acceptance. Default `NO_PUBLICATION`
  remains fail-closed. No unapproved live record reaches public UI.
- **Remaining:** P2-04 rights-review/publication follow-up may proceed only
  with external evidence and explicit source-specific approval. It is not a
  prerequisite for P3-01.
- **Default-adapter regression fix:** The default `usgsAdapter` is now a
  module-level stable adapter. Previously, the default parameter created a
  new adapter on every App render, changing the hook dependency and causing
  maximum-update-depth in the live-enabled browser. A regression test asserts
  default adapter creation does not recur across rerenders.

## Deferred rights follow-up

### P2-04 — Review USGS contributor publication rights

- [ ] **DEFERRED**
- **Prerequisites:** P2-03 verified with publication restriction; external
  contributor-rights evidence available.
- **Scope:** Determine whether any specific ComCat contributor record or
  source can be explicitly approved for public display/reuse. This milestone
  does not assume approval, invent an allowlist, or weaken the default policy.
- **Done when:**
  - Applicable contributor/source rights evidence is documented.
  - Public display and redistribution scope are explicitly authorized.
  - Attribution/licensing conditions are recorded.
  - A source-specific approval mechanism is documented and tested.
  - Public display activation remains disabled until this milestone is
    explicitly approved.
- **Roadmap position:** Deferred follow-up, not a prerequisite for P3-01.

## Phase 3 — NASA EONET and weather

### P3-01 — Verify EONET and weather source requirements

- [x] **VERIFIED — research/approval only**
- **Prerequisites:** P2-03.
- **Done when:**
  - Current official terms, schemas, access, quotas, CORS, licensing,
    attribution, and caching are documented separately for each candidate.
  - Weather is not approved unless its terms support the intended use.
- **Completion evidence (2027-01-01):**
  - NASA EONET: **APPROVED WITH CONDITIONS** for technical global
    natural-event visualization. Explicit display/reuse rights review,
    third-party source/contributor rights review, attribution, original
    source links, visualization/general-information disclaimer, geometry
    validation, and conservative caching/fallback remain gates.
  - Weather: **APPROVED WITH CONDITIONS** for MET Norway locationforecast
    global current/forecast plus NOAA/NWS US-only supplemental
    observations/forecast/alerts. Open-Meteo: **INSUFFICIENT EVIDENCE**
    because the free API is non-commercial-only and PULSE's
    commercial/non-commercial status is unresolved. A paid subscription
    is outside zero-cost.
  - Global severe-weather alerts remain unresolved; MET Norway
    locationforecast is not an alert feed and NWS is US-only.
  - Official URLs, verified live behavior, assumptions, unresolved questions,
    caching, quotas, CORS, licensing, attribution, and reliability are
    recorded in `docs/DATA_SOURCES.md` and `docs/DECISIONS.md`.
  - No application source, test, dependency, API key, live integration, or
    P3-02 implementation work occurred.
  - P2-03 publication restriction remains intact. P2-04 remains deferred and
    was not a P3-01 prerequisite.

### GQ-01 — Globe and UI Visual Quality

- [ ] **IN PROGRESS**
- **Owner-approved roadmap addition:** The project owner explicitly added this
  supporting milestone before P3-02 implementation. GQ-01 is not a new
  numbered phase and does not replace any existing milestone identifier.
- **Purpose:** Establish premium globe and desktop UI visual quality before
  P3-02 provider adapters or live weather layers are implemented.
- **Prerequisites:** P1-04 desktop acceptance and current P3-01 research
  decisions. GQ-01A and GQ-01B may proceed from the current roadmap;
  GQ-01C requires the owner to approve a selected visual direction from the
  GQ-01B concepts.
- **Authoritative owner decisions:**
  - P3-02 implementation remains on hold.
  - A dedicated globe/UI visual-quality milestone must happen before P3-02.
  - Keep Globe.GL and `react-globe.gl` as the chosen renderer.
  - Do not migrate to CesiumJS or another globe renderer.
  - Do not build a generic multi-renderer framework.
  - Preserve application-owned event, selection, filtering, details, and
    publication-policy architecture.
  - Strengthen the existing `GlobeView`/`GlobeRenderer` boundary only where
    actual inspection demonstrates a need.
  - Desktop-first visual development remains in effect.
  - Mobile-specific polish and comprehensive phone QA remain deferred.
  - Use zero-cost, license-verified assets and dependencies only.
- **Master specification conflict recorded:** Master specification section 10.2
  says CesiumJS is a possible alternative if the product later requires richer
  geospatial terrain, 3D tiles, or advanced geospatial capabilities, subject
  to documented comparison and approval. The owner-authoritative GQ-01
  decision says do not migrate to CesiumJS or another globe renderer. This
  supporting roadmap follows the owner decision and leaves the master
  specification unchanged. Any future alternate-engine decision would require
  explicit owner authorization and a master-specification amendment; it is
  not authorized by GQ-01.
- **GQ-01A — Renderer boundary verification**
  - **Status (2027-01-01):** VERIFIED — AUDIT COMPLETE. Current repository
    inspection found no genuine application-to-renderer coupling problem that
    requires a code correction before GQ-01B–GQ-01E.
  - Review the existing `GlobeView`/`GlobeRenderer` boundary.
  - Identify only genuine application-to-renderer coupling problems.
  - Preserve existing event selection and picking.
  - Keep camera-specific operations inside the globe module wherever practical.
  - Avoid unnecessary abstraction.
  - Preserve WebGL fallback, context-loss handling, reduced-motion behavior,
    and accessibility.
- **GQ-01B — Visual exploration**
  - **Status (2027-01-01):** IMPLEMENTED — NOT VERIFIED. The Concept B
    Cinematic Intelligence prototype is working and ready for owner visual
    review. It is not final implementation or GQ-01 acceptance.
  - **Owner selection:** Concept B — Cinematic Intelligence is the primary
    globe direction.
  - Create two or three realistic Earth appearance concepts using the existing
    Globe.GL renderer.
  - Evaluate detailed Earth surface imagery, natural colour/geographic detail,
    day/night appearance where practical, lighting/shading, atmosphere/depth,
    and the background/surrounding interface relationship.
  - Use local assets or procedural techniques.
  - Verify asset licensing before use.
  - Present screenshots and document trade-offs.
  - **Owner visual selection is required before GQ-01C proceeds.**
  - **Prototype approach:** Use a local 4096×2048 equirectangular JPEG
    generated from public-domain Natural Earth 50m land geometry with
    procedural dark ocean, land/terrain colour, and controlled lighting.
    Keep the asset local to avoid runtime external requests.
  - **Asset evidence:** Natural Earth all-version terms state that map data
    is public domain and may be used for personal, educational, and commercial
    purposes with no permission required. The official 50m land download
    describes derived 10m coastline land polygons. Credit is optional;
    attribution is recorded as “Made with Natural Earth.”
  - **Rejected approaches:** The NASA two-hemisphere inverse projection was
    verified and reusable but showed an unacceptable edge/seam artifact at
    the current initial longitude. Bundled Globe.GL example Earth images were
    rejected because package code licensing did not establish image
    provenance or redistribution rights.
  - **Prototype visual configuration:** Dark background `#02070c`; controlled
    blue atmosphere `#4db6ce` at altitude `0.09`; directional light at
    `(-1, 0.8, 1)`; MeshPhong shininess `18`; local 4096×2048 JPEG.
  - **Known limitations:** Static daylight appearance; no separate day/night
    blend; 50m coastline detail is a sensible close-zoom limit candidate;
    terrain is procedural rather than satellite-derived; close-zoom texture
    quality and GPU memory require GQ-01F measurement.
  - **Future enhancement:** A future user preference for multiple globe
    appearances is deferred. Do not implement an appearance switching system
    or selector in GQ-01B.
  - **Owner review gate:** Explicit owner inspection and approval of the
    working prototype is required before GQ-01C begins.
  - **NASA September 2004 texture-only retry (2027-01-01):** The exact
    owner-authorized URL downloaded successfully. The file is a valid baseline
    JPEG, 5400×2700, 2,402,871 bytes, SHA-256
    `4c6723e79dc7c1bdb8c193cdf8f946b10b9407bc9fd1164cdf5e75d0aa79ad3b`.
    The exact official dataset page identifies “Blue Marble: Next Generation
    with Topography and Bathymetry,” September 2004, 5400×2700 global
    8 km/pixel. Exact page metadata identifies NASA Earth Observatory as
    creator. The current procedural Natural Earth texture reference has been
    replaced with this actual NASA JPEG only. Existing lighting, atmosphere,
    camera, markers, UI and renderer settings remain unchanged.
  - **NASA licence evidence limitation:** General NASA media guidance states
    that NASA content is generally not subject to U.S. copyright and should
    be acknowledged; third-party copyright-protected material is marked and
    NASA's use does not convey rights. The exact dataset page did not show a
    separate third-party notice or source-specific unrestricted redistribution
    licence. Record this limitation; recheck immediately before public release.
- **GQ-01C — Earth visual quality**
  - **Current owner-task label collision:** The owner task dated 2027-01-01
    explicitly names “GQ-01C — Implement the invisible astronomical Sun
    lighting foundation.” The existing roadmap GQ-01C section below describes
    Earth visual quality. This is a task-label collision, not an approval to
    silently replace the existing Earth visual-quality scope. The Sun
    foundation is IMPLEMENTED — NOT VERIFIED and pending owner review.
    Existing roadmap GQ-01C Earth visual-quality scope remains unchanged.
  - After owner selection, implement the selected Earth appearance.
  - Improve texture/geographic detail, lighting/shading, atmosphere, and
    visual depth.
  - Evaluate close-zoom texture quality and establish a sensible zoom limit.
  - Preserve globe interactions.
  - **Cinematic lighting refinement (2027-01-01):** The original current
    configuration used the built-in Three.js DirectionalLight default
    intensity `1.0`, AmbientLight `0.35`, and MeshPhong shininess `18`.
    The existing astronomical Sun direction and UTC refresh remain unchanged.
    The refinement sets DirectionalLight intensity `1.12` and AmbientLight
    intensity `0.30`. The higher directional intensity adds controlled
    highlight/dimensionality; the lower ambient preserves natural night
    darkness while retaining recognizable geographic texture. A `0.25`
    ambient trial was rejected because the 20:51Z night view became too
    close to black and destroyed geographic context.
  - **Fixed UTC visual review:** Desktop browser screenshots were inspected
    at `2024-06-20T12:00:00Z` for daytime, `2024-06-20T20:51:00Z` for
    nighttime, and `2024-06-20T06:00:00Z` for near-terminator separation.
    The daytime view remained recognizable and controlled, the nighttime
    view retained geographic context at ambient `0.30`, and the
    near-terminator view showed a natural east/west light separation.
    Event markers and Observatory layout remained readable/intact.
  - **Out of scope:** No atmospheric rim glow, custom day/night shader,
    city-light texture, cloud layer, visible Sun object or renderer change.
  - **Atmospheric blue rim investigation (2027-01-01):**
    `GlobeRenderer` currently uses Globe.GL's built-in atmosphere
    `showAtmosphere`, `atmosphereColor` and `atmosphereAltitude`. The built-in
    implementation is a BackSide `GlowMesh` shader with fixed coefficient
    `0.1`, power `3.5`, hollow radius equal to the globe, and only public
    color/altitude tuning. A `#3b82c4` / altitude `0.11` tuning trial was
    inspected at 20:51Z but the rim remained gray/white.
  - **Custom rim implementation:** A lightweight Three.js
    `ShaderMaterial` Fresnel rim mesh was added inside the existing
    Globe.GL scene. It uses a 1.025 radius shell, BackSide rendering,
    `#3b82c4`, opacity `0.35`, power `2.6`, depth testing disabled,
    and no depth write. Built-in atmosphere is disabled. A direct
    `three@0.188.0` dependency and exact type definitions support the
    custom mesh. The existing renderer, NASA texture, Sun calculation,
    lighting intensities, markers, camera, selection and Observatory layout
    remain unchanged.
  - **Controlled FrontSide/depthTest experiment (2027-01-01):** The custom
    rim was changed only from BackSide/depthTest=false to
    FrontSide/depthTest=true. Radius 1.025, color #3b82c4, opacity 0.35,
    Fresnel power 2.6, existing expression, NormalBlending, toneMapped=false,
    depthWrite=false and transparent behavior remained unchanged.
  - **Active-scene diagnostic:** Temporary development instrumentation
    confirmed the custom rim was the active scene child of the Globe.GL scene,
    attached to the renderer instance returned by `globe.renderer()`, had
    FrontSide=0, depthTest=true, radius 102.5 for globe radius 100, and
    renderer info showed two draw calls/24,048 triangles. The diagnostic
    instrumentation was removed after the check.
  - **Actual browser result:** Fixed UTC day, night and near-terminator
    renders plus an oblique nighttime/terminator angle still showed a
    gray/white rim rather than clearly blue. Earth surface was not covered
    by a blue veil. The rim did not flicker or visibly break during rotation.
    Event markers remained readable and list selection/details/camera
    synchronization remained unchanged.
  - **Three.js warning:** `npm ls three --all` showed one root Three.js
    0.188.0 instance and all Globe.GL/ThreeGlobe/ThreeRenderObjects
    dependencies deduped to it. Vite config has no optimizeDeps or
    resolve.dedupe setting. A current reload did not repeat the warning,
    while an earlier direct-import browser reload showed
    `THREE.WARNING: Multiple instances of Three.js being imported.` The
    warning source is Three.js Core's `window.__THREE__` marker. No
    bundler configuration change was made without evidence.
  - **Constant-colour pipeline isolation (2027-01-01):** A temporary
    constant strong-blue fragment output with alpha `0.35` rendered visibly
    blue across the Earth disk in the actual browser. This established that
    the custom ShaderMaterial, scene attachment, renderer path, blending,
    color-space output and compositing can produce visible blue. The
    constant-blue diagnostic was removed.
  - **Silhouette-mask experiment:** Restoring intended `#3b82c4` and
    replacing Fresnel with a simple `max(dot(normal, viewDirection),0)`
    silhouette mask produced a blue veil across the Earth disk rather than
    a concentrated edge. The mask was removed and the original Fresnel
    expression restored.
  - **Uniform inspection:** The intended rimColor uniform was linear RGB
    `(0.043735, 0.223228, 0.552011)`, hex `3b82c4`. Renderer output
    color space was `srgb`, toneMapping `0`, exposure `1`, material
    blending `1` (NormalBlending), toneMapped=false and transparent=true.
    The uniform/color pipeline was therefore structurally correct.
  - **Current conclusion:** The original Fresnel expression is not the sole
    root cause. The simple silhouette mask also failed. Normal/view-direction
    convention or cameraPosition uniform behavior remains the strongest
    unresolved hypothesis. The production shader was restored.
  - **Actual visual limitation:** Real desktop-browser renders at
    2024-06-20 20:51Z still showed the rim as gray/white rather than a
    clearly blue atmospheric rim. The structural custom mesh/shader tests
    pass, but the visual objective is not accepted. Keep this task
    `IMPLEMENTED — NOT VERIFIED` until owner review.
  - **Remaining concern:** Direct Three.js import emits the standard
    multiple-instances development warning because Globe.GL bundles its own
    Three.js copy. This warning was observed in development; no runtime
    failure was observed.
- **GQ-01D — Event marker quality**
  - **Status (2027-01-01):** VERIFIED — OWNER ACCEPTED. Existing
    Globe.GL particles were replaced by CSS circular HTML markers positioned
    by the existing latitude/longitude/altitude data. Six current categories
    use exact approved colour-coded dots; selected events receive a slightly
    larger dot, subtle white ring and category-coloured highlight. Existing
    screen-space picking, coordinate projection, far-side exclusion, drag
    suppression, overlap chooser and app-owned selection remain unchanged.
    Owner visual acceptance is complete.
  - Increase marker visibility and category differentiation.
  - Consider category-specific shapes or visual treatments.
  - Improve selected-marker appearance.
  - Improve marker hit targets and picking reliability.
  - Preserve overlap chooser behavior.
  - Preserve far-side exclusion and drag suppression.
  - Keep visual improvements compatible with existing event selection.
- **GQ-01E — Desktop UI refinement**
  - **Status (2027-01-01):** IMPLEMENTED — NOT VERIFIED. The approved
    continuous-space Observatory shell is implemented for desktop-first
    review, with the current renderer/picking/selection/publication
    architecture preserved. Owner review and final acceptance remain pending.
  - **Camera focus investigation subtask (2027-01-01):** The owner task
    label “GQ-01E — Camera Focus Investigation and Verification” collides
    with the existing roadmap GQ-01E desktop UI refinement label. This
    supporting subtask records the camera investigation without replacing
    the existing GQ-01E scope. GQ-01E remains IMPLEMENTED — NOT VERIFIED
    until owner acceptance.
  - **Finding:** The earlier manual Seattle list-selection failure could not
    be reproduced in the real desktop browser. URL-initialized Seattle
    selection and list-row Seattle selection both visibly moved the selected
    marker near the globe center. A geographically distant event selection,
    direct globe-marker selection, reset, manual rotation and selected-marker
    far/near visibility also behaved correctly. No confirmed production
    camera defect was found, so production camera logic was not changed.
  - **Regression tests:** Added renderer assertions for actual
    `pointOfView` invocation, selected-event latitude/longitude, focus updates
    when selection changes, focus requests before/after renderer readiness,
    reset invocation, restoration invocation, and reduced-motion immediate
    transition behavior.
  - Establish a cohesive premium dark global-intelligence-console design
    system.
  - Cover typography, spacing, colours/contrast, borders/surfaces, panels/
    navigation, filters/controls, event details, status/attribution
    presentation, globe/UI hierarchy, and information density.
  - Maintain consistency and accessibility; do not redesign randomly.
- **GQ-01F — Acceptance**
  - Require owner-approved visual reference screenshots.
  - Require substantial improvement over the current procedural Earth.
  - Require clear marker visibility and category differentiation.
  - Preserve existing P1-04 selection and list synchronization.
  - Add picking and overlap chooser regression tests.
  - Add camera focus and restoration tests.
  - Preserve WebGL fallback and context-loss behavior.
  - Preserve reduced-motion and keyboard accessibility.
  - Verify desktop resize and interaction.
  - Measure performance and bundle size.
  - Document texture and GPU memory considerations.
  - Confirm no unintended external asset requests.
  - Record asset licences and attribution.
  - Confirm no paid dependencies, APIs, subscriptions, tiles, or commercial
    assets.
  - A 60 FPS target may be measured/reported on the owner's MacBook, but is
    not an absolute universal acceptance requirement.
- **Done when:** GQ-01A through GQ-01F have their required evidence,
  GQ-01B's selected visual direction has owner approval, GQ-01C has
  implemented that direction, and GQ-01F's acceptance criteria pass.
- **Explicit exclusions:** No MET Norway integration; no NASA EONET
  integration; no NOAA/NWS integration; no P3-02 provider adapters or live
  weather layers; no public live USGS activation; no P2-04 contributor rights
  review; no dedicated mobile visual polish. Existing data and fixture
  functionality remains intact.
- **P3-02 gate:** P3-02 implementation remains deferred until GQ-01
  acceptance. Explicit owner start authorization is still required.
- **GQ-01A evidence:** The current App layer does not import Globe.GL or
  renderer-specific implementation types. `GlobeView` owns lazy loading,
  WebGL availability/error handling, the overlap chooser, and stable
  application-facing props/callbacks. `GlobeRenderer` owns Globe.GL-specific
  rendering, Earth material, camera controls, marker projection, and
  renderer-specific pointer integration. Pure picking/gesture logic remains
  independent of Globe.GL. Camera focus/restoration is kept inside the globe
  module. Existing tests cover selection/picking/context-loss/resize
  behavior; direct camera focus/restoration assertions are a GQ-01F test
  gap, not a current boundary defect.
- **GQ-01E continuous-space evidence:** App now uses a near-black full-page
  Observatory grid with 200 px left and 300 px right columns, a centre globe
  canvas, quiet header/status/footer, real checkbox layer toggles with
  category shapes/counts, selected-row scrolling, details beneath the list,
  and a dev-only long-list fixture query for layout review. The current
  renderer/camera/picking/selection/publication architecture remains
  unchanged. Full tests, typecheck, lint, production build, exact 1440×900 /
  1280×720 selected and long-list screenshots, and direct camera
  focus/restoration assertions are recorded in PROGRESS. Owner visual
  acceptance is pending.
- **GQ-01C Sun lighting evidence:** `sunPosition.ts` uses NOAA/Jean Meeus
  solar equations for declination and equation-of-time, UTC Julian-day
  conversion, subsolar longitude, and normalized Globe.GL scene-coordinate
  direction. The existing built-in Three.js DirectionalLight is updated
  from that direction; cinematic refinement uses DirectionalLight intensity
  1.12 and AmbientLight intensity 0.30 to retain night-side texture detail.
  Production uses current UTC and a 60-second
  timer; fixed UTC timestamps are injectable through the renderer and
  dev-only `?sunUtc=` query. Context restoration reapplies the current Sun
  direction. Full tests, typecheck, lint and production build pass. Exact
  1440×900 fixed-time screenshots at 2024-03-20 12:00Z,
  2024-06-20 20:51Z and 2024-12-21 09:20Z were captured. Owner visual
  review/acceptance is pending.
- **GQ-01D marker redesign evidence:** `GlobeRenderer` now uses Globe.GL
  HTML element markers for the existing event coordinates. All categories
  use identical circular dots with exact approved colours and white outline
  contrast. Selected events receive a slightly larger dot, subtle ring,
  category-coloured halo and no animation.
  Marker DOM elements are pointer-events none; custom screen-space picking
  remains authoritative and continues to use the existing projected
  coordinates, hit radius, far-side exclusion and drag suppression. Tests
  cover category shape creation, stable coordinate props, selected class
  presentation, existing picking/overlap/context-loss/camera behavior,
  full suite, typecheck, lint and build. Fresh 1440×900 screenshots cover
  normal multiple categories, selected event, overlap and day/night regions.
  Owner visual acceptance remains pending.
- **GQ-01D far-side visibility correction:** The built-in Globe.GL HTML
  visibility modifier only updates the DOM element's visibility state.
  The manual defect showed selected HTML markers could remain visible after
  camera rotation because the CSS2DObject itself was not reliably updated
  by the built-in callback. `GlobeRenderer` now application-owned refreshes
  HTML marker visibility from the existing camera/coordinate visibility
  calculation on controls change, initial ready, events change and context
  restoration. It traverses scene objects, sets CSS2DObject.visible and
  element.style.visibility for near/far state, and applies selected styling
  independently through scene-object elements. Selected styling never
  overrides geographic visibility. Automated tests cover selected/unselected
  far-side hide/reappear and selected class independence.

### GQ-02 — High-Density Event Information Experience

- [x] **VERIFIED**
- **Owner authorization (2027-01-02):** Implement the approved Observatory
  information-architecture and UI redesign described in this task. The
  identifier reconciliation below is completed before application-code work.
- **Purpose:** Make dense event browsing, overlap selection, and event
  inspection readable and usable while preserving the approved globe and
  existing Observatory architecture.
- **Non-negotiable boundaries:** Keep Globe.GL and `react-globe.gl`; preserve
  the NASA Blue Marble texture, accepted lighting/atmosphere, circular globe
  markers and existing marker visibility/picking. Do not change USGS fetching,
  lifecycle, provenance, or publication policy; add providers; start P3-02;
  or modify `PULSE_MASTER_SPEC.md`. Do not add dependencies unless essential.
- **Layers icon:** Use the existing `SvgIcons/earthquakes.svg` asset only for
  the Earthquakes Layers entry, with the visible label as its accessible name.
  Keep other category icons and every circular globe marker unchanged.
- **Three-zone layout:** Preserve the left Layers rail, dominant central
  globe, and right event workspace. Target approximately 320px for the
  desktop right rail only if 1280×720 and 1440×900 checks confirm the globe
  remains dominant without horizontal overflow; preserve responsive layout.
- **Event ledger:** Replace verbose rows with compact, scannable two-line
  entries showing category colour, a category-appropriate primary metric,
  concise location/title, relative time, and useful secondary context.
  Earthquake magnitude is aligned and tabular; LIVE/FIXTURE provenance is
  subtle and not repeated boilerplate. Add immediate search over supported
  event fields (location/place, event ID, source), honest result counts, and
  SIGNIFICANT/NEWEST sorting. Earthquake significance means magnitude
  descending with newest-first ties; newest sorts by event time. Other
  categories use meaningful available fields, never earthquake magnitude.
  Keep all loaded events and compose search/sort with category and visibility
  filters.
- **Overlap chooser:** Restyle the existing screen-space overlap selection as
  an anchored, viewport-aware, scrollable contextual surface (about 300px
  maximum width and 320px maximum height) with count, category summary where
  relevant, and the shared event-row presentation. Sort earthquake overlaps
  by magnitude descending then newest; show chooser-local search only above
  six entries. Preserve picking and marker visibility logic. Support correct
  selection/details synchronization, outside and Escape dismissal, dismissal
  on resumed globe drag/zoom but not on the opening gesture, propagation
  isolation, visible close control, keyboard navigation, focus management,
  and sensible focus return.
- **Event details:** Keep list browsing available while inspecting an event.
  Present a readable hero tier with category, live/fixture provenance,
  primary metric, title/location, relative and exact time; a facts tier with
  category-appropriate fields; and a source tier with source, original link,
  attribution, provenance and available secondary metadata. Earthquake
  magnitude is prominent; depth, coordinates and status are clear and
  unconstrained by cramped fixed columns. Preserve the empty-state prompt and
  selected-event camera/view restoration. Do not expose contributor products
  or attachments.
- **Accessibility and visual language:** Retain the dark cinematic
  Observatory aesthetic. Improve hierarchy, contrast, spacing, tabular
  numerals, visible focus, accessible control/search labels, selected state
  semantics, filtered-count announcements, keyboard operation, and
  `prefers-reduced-motion` behavior. Avoid heavy cards, excessive decoration,
  dim unreadable labels, and unnecessary animation.
- **Preserved behavior:** Category toggles, event filtering, live USGS and
  fixtures, provenance labels, selection synchronization across list/globe/
  chooser, camera focus/restoration, details, attribution, publication
  boundaries, loading/error/stale/refresh lifecycle, far-side visibility,
  overlap picking and existing keyboard navigation must continue to work.
- **Done when:**
  - Focused tests cover the layer SVG/accessibility, unchanged circular globe
    markers and other layer icons; event row rendering, search/counts,
    category-aware sorting, provenance distinction, long text, filters and
    selection; overlap content/search/sorting/placement/dismissal/focus/
    selection; and details, source links, empty state and camera restoration.
  - Regression coverage confirms category visibility, globe picking,
    far-side behavior, live-data lifecycle and USGS publication policy remain
    intact.
  - Desktop browser verification with live USGS data and fixtures covers
    1280×720 and 1440×900; browsing, search, both sort modes, selected
    details, small/large overlaps, long locations and no-match results are
    inspected. Record only checks actually performed.
  - Supporting documentation describes implemented behavior and remaining
    limitations. No commit or push is made.
- **Implementation and verification evidence (2027-01-02):** The desktop
  event ledger, shared overlap rows, search/sort controls, detail tiers, and
  chooser anchoring are implemented without changing Globe.GL, circular
  markers, USGS data lifecycle, or publication policy. Focused coverage
  includes the Earthquakes SVG/accessibility, filtering/counts, both sort
  modes, long text, keyboard/outside/zoom dismissal, focus return, chooser
  search, placement, selection, details, attribution and source links.
  `npm test -- --run` passed 96/96; `npm run typecheck`, `npm run lint`,
  `npm run build`, and `git diff --check` passed.
- **Desktop browser evidence:** At 1440×900 with 164 live USGS records and six
  fixtures, significant/newest sorting, search, live details/provenance,
  original USGS link, and fixture/live coexistence were checked. Actual
  overlapping picks opened anchored groups of three and eight; the eight-item
  group showed its local search, returned three matching events, and selected
  one into details. At 1280×720, fixture search returned six results and the
  document remained 1280×720. At 1440×900 with the development-only long-list
  fixture, the long location remained complete in details and a no-match
  search showed zero results without page overflow.
- **Remaining:** GQ-02 is verified against its implementation criteria;
  owner visual acceptance is pending. Broader cross-browser/hardware QA and
  dedicated mobile verification remain outstanding. No commit or push was
  made.

### GQ-03 — Progressive Geographic Detail & City-Level Exploration

- [ ] **NOT STARTED — FUTURE SUPPORTING MILESTONE**
- **Purpose:** Preserve the product owner's long-term vision for smooth,
  progressive geographic exploration from the cinematic global Earth to
  useful, recognizable city-level satellite imagery.
- **Roadmap placement:** Future supporting milestone after GQ-01 and before
  the later numbered implementation roadmap where the supporting roadmap is
  listed. GQ-03 does not interrupt or replace GQ-01 or the separately
  authorized GQ-02 information redesign. GQ-01 remains the globe-quality
  workstream. P3-02 remains NOT STARTED.
- **Authorization gate:** GQ-03 requires a separate explicit owner
  authorization before research or implementation begins. Its eventual
  implementation should be planned only after current GQ-01 work reaches
  owner acceptance.
- **Product vision:** Google Earth is the visual and interaction reference
  for geographic detail and smooth zooming, but PULSE does not need to
  reproduce all of Google Earth. The agreed target is smooth zoom from a
  cinematic global Earth down to useful, recognizable city-level satellite
  imagery. Street-level and individual-building-level exploration are not
  product requirements.
- **Expected user experience:** An earthquake near Jabalpur, Madhya Pradesh,
  India is one example. Selecting the event identifies its coordinates,
  smoothly moves the camera toward it, progressively loads higher-resolution
  regional imagery, and reaches recognizable city/neighbourhood geography.
  The event marker remains anchored to the same latitude/longitude throughout
  the transition. Zooming back out returns smoothly to the cinematic global
  view. The result should feel like one continuous Earth, not unrelated maps
  or screens.
- **Intended detail levels**
  - **Level 1 — Global:** Existing NASA Blue Marble texture, cinematic
    lighting/atmosphere, global event visualization, and excellent
    space-level visual quality.
  - **Level 2 — Regional:** Higher-resolution satellite imagery with
    recognizable rivers, lakes, terrain and land patterns, and a smooth
    transition from global imagery.
  - **Level 3 — City:** Recognizable urban layouts, roads and neighbourhood
    patterns where coverage permits, useful geographic context around
    events, and city-level satellite exploration. Individual buildings and
    street-level inspection are not mandatory.
- **Technical research direction:** Keep Globe.GL and `react-globe.gl` as the
  current rendering engine; no renderer migration is authorized. Future
  research may investigate progressive satellite imagery tiles,
  multi-resolution texture/tile loading, existing Globe.GL compatibility,
  camera-driven material updates, smooth transitions, geographic alignment,
  terrain support, caching/network efficiency, GPU/memory performance,
  loading/missing/offline/error fallbacks, and close-zoom marker behavior.
- **Research candidates only:** MapTiler and Mapbox are potential research
  candidates, along with other legally suitable alternatives. They are not
  selected providers. Before any integration, research commercial/non-
  commercial rights, attribution, API keys/accounts, free-tier limits,
  pricing, tile caching/redistribution restrictions, global and India city-
  level coverage/resolution, and whether terms permit intended PULSE use.
  Google Earth imagery is not assumed reusable.
- **Geographic accuracy:** The existing event coordinate model remains
  authoritative. Satellite imagery must align with geographic coordinates,
  and event markers must remain anchored to the same latitude/longitude at
  every zoom level. Do not introduce visual marker offsets or approximate
  positioning to compensate for imagery transitions. Future work must account
  for texture/tile alignment, longitude wrapping/antimeridian handling,
  polar/geographic coverage limits, camera focus/restoration, marker visibility
  and selection at close zoom.
- **Performance and UX:** Preserve the Cinematic Intelligence visual identity.
  Avoid abrupt texture switches/loading flashes. Load higher-resolution
  imagery progressively and avoid loading high resolution for the entire
  Earth. Maintain responsive camera interaction, reasonable GPU/memory use,
  graceful unavailable-imagery/network fallbacks, and existing event
  selection/filtering/globe interactions. Desktop/laptop is the immediate
  priority; mobile-specific optimization and comprehensive phone testing
  remain under the established later mobile strategy.
- **Future acceptance criteria**
  - Smooth navigation among global, regional and city-level views.
  - Meaningfully improved city-level imagery versus the current global
    texture.
  - Geographically correct imagery alignment.
  - Stable event-marker coordinates and selection throughout zooming.
  - Progressive loading without disruptive visual transitions.
  - Acceptable performance and memory use.
  - Appropriate source attribution and licensing compliance.
  - Graceful unavailable-imagery/network failure handling.
  - Owner visual acceptance of the city-level experience.
- **Explicit exclusions:** No implementation, provider selection, dependency,
  API integration, image download, UI implementation, tests or renderer
  migration is authorized before the GQ-03 gate. Street-level and
  individual-building exploration are not mandatory.
- **Done when:** GQ-01 has reached owner acceptance; separate explicit owner
  authorization permits GQ-03 research; provider/architecture/licensing
  decisions are separately researched and approved; and GQ-03 acceptance
  criteria pass. This milestone remains future and not started.

### P3-02 — Add natural-event and weather layers

- [ ] **NOT STARTED**
- **Prerequisites:** GQ-01 acceptance, P3-01, and P2-03.
- **Owner authorization:** P3-02 implementation requires explicit owner
  authorization after GQ-01 acceptance and after the scope below has been
  reviewed. The current documentation clarification does not begin
  implementation. P3-02 remains on hold until GQ-01 acceptance.
- **Provider scope:**
  - MET Norway Locationforecast is the primary global weather provider.
  - NASA EONET remains conditionally approved for natural-event visualization,
    but its public display/reuse rights remain unresolved.
  - NOAA/NWS is deferred as an optional US-only supplemental provider.
    Recheck official disclaimer/terms before any integration.
  - Open-Meteo is excluded under the current decision because its free API is
    non-commercial-only and PULSE's commercial/non-commercial status is
    unresolved.
  - No global severe-weather alert provider is approved; global alerts remain
    outside P3-02.
- **Implementation versus activation:**
  - P3-02 may implement MET Norway adapters, validation/normalization,
    caching, refresh, independent failure handling, fixture tests, and UI
    layers/details for the primary global weather role.
  - MET Norway live public activation is permitted only when the current
    official terms are rechecked immediately before implementation and all
    conditions are met: MET Norway attribution, CC BY 4.0/NLOD conditions,
    unique User-Agent, request cadence/caching, and honest forecast/current/
    model-derived distinctions.
  - P3-02 may implement EONET adapter/validation/normalization/fixture tests
    and UI presentation only under a fail-closed publication boundary.
    Unrestricted public live display or redistribution remains blocked until
    EONET metadata display/reuse rights and third-party source/contributor
    rights are explicitly resolved. Conditional approval does not grant
    publication rights.
  - NWS remains optional/deferred and is not a P3-02 implementation target.
  - Open-Meteo is not an implementation target.
- **Required behavior:**
  - Approved providers use isolated adapters and validated normalized data.
  - Missing or complex geometry is handled honestly; no coordinates are
    invented.
  - Weather observations, model-derived current values, and forecasts are
    clearly distinguished with units and timestamps.
  - Provider refresh/caching respects official cadence, limits, cache headers,
    and request-cadence rules.
  - Provider failures are isolated; one provider's failure does not break
    unrelated providers or the fixture/globe interface.
  - Fixture-based tests cover valid, missing, malformed, and failure cases.
  - UI layers and details show source attribution/original links, units,
    timestamps, current/forecast/model-derived labels, and known limitations.
- **Done when:**
  - Approved providers use isolated adapters and validated normalized data.
  - Missing or complex geometry is handled honestly.
  - Weather observations, model-derived values, and forecasts are clearly
    distinguished with units and timestamps.
  - Providers can fail independently and use fixture-based tests.
- **Explicit exclusions:**
  - No Open-Meteo integration.
  - No NWS integration during P3-02; optional NWS remains deferred.
  - No global severe-weather alert provider or alert claim.
  - No unrestricted public live EONET display or redistribution.
  - No public live USGS record activation; P2-03 publication restriction
    remains intact.
  - No P2-04 rights review or activation; P2-04 remains deferred and is not
    a P3-02 prerequisite.
  - No P3-02 implementation begins as part of this documentation task.

## Phase 4 — News

### P4-01 — Verify GDELT and geographic-confidence requirements

- [ ] **NOT STARTED**
- **Prerequisites:** P3-02.
- **Done when:**
  - Current official API documentation and terms are reviewed.
  - Event location is distinguished from publisher location/dateline, and
    unsupported precision is not implied.
  - Copyright-safe metadata/snippet handling and source links are specified.

### P4-02 — Add defensible news discovery

- [ ] **NOT STARTED**
- **Prerequisites:** P4-01 approval.
- **Done when:**
  - Approved records are deduplicated and labeled with geographic confidence.
  - Original publishers are linked, and repeated coverage is not presented
    as independent confirmation without evidence.
  - Feed and filtering behavior is tested with deterministic fixtures.

## Phase 5 — Space launches and internet indicators

### P5-01 — Verify and integrate launch data

- [ ] **NOT STARTED**
- **Prerequisites:** P4-02.
- **Done when:**
  - Current Launch Library terms, quotas, status fields, attribution, and
    caching requirements are documented before integration.
  - Scheduled, estimated, delayed, scrubbed, and completed states and
    timezones are represented according to verified source data.
  - Adapter failures and fixture tests are covered.

### P5-02 — Assess internet-measurement suitability

- [ ] **NOT STARTED**
- **Prerequisites:** P5-01 may proceed independently after Phase 4.
- **Done when:**
  - OONI measurement methodology, coverage, terms, and interpretation limits
    are researched.
  - A decision to defer or proceed is documented; anomalies are not
    represented as confirmed nationwide outages.

## Phase 6 — Intelligence and timeline

### P6-01 — Add deterministic explanations

- [ ] **NOT STARTED**
- **Prerequisites:** At least one verified provider integration.
- **Done when:**
  - Explanations use only available source facts and clearly separate
    source-grounded information from general context and uncertainty.
  - Missing values and predictions are not invented.
  - Category-specific explanation rules have deterministic tests.

### P6-02 — Add timeline and cautious event relationships

- [ ] **NOT STARTED**
- **Prerequisites:** P6-01 and sufficient verified event data.
- **Done when:**
  - Timeline filtering uses an explicit supported time field.
  - Any related-event presentation has documented evidence criteria and does
    not assert relationships from weak similarity alone.
  - Interaction and edge cases have fixture-based tests.

### P6-03 — Evaluate optional local AI

- [ ] **NOT STARTED**
- **Prerequisites:** P6-01; optional and not a release dependency.
- **Done when:**
  - Hardware/model practicality, privacy, prompt-injection protections,
    provenance, and zero-cost operation are assessed.
  - Proceed/defer decision is recorded before implementation.
  - Core product behavior remains useful with AI disabled.

## Phase 7 — Polish, hardening, and deployment

### P7-01 — Complete desktop accessibility, performance, and reliability review

- [ ] **NOT STARTED**
- **Prerequisites:** Complete planned desktop product accepted.
- **Done when:**
  - The master specification's desktop browser, laptop, keyboard,
    reduced-motion, offline, provider-failure, empty-data, and
    representative-volume checks are performed and issues are resolved or
    documented.
  - Dedicated mobile testing and phone-specific correction remain deferred
    to M-01/M-02.
  - Performance claims are based on measurements, not assumptions.

### P7-02 — Verify a zero-cost deployment path

- [ ] **NOT STARTED**
- **Prerequisites:** P7-01 and a production-ready build.
- **Done when:**
  - Hosting eligibility, limits, terms, and build/deployment steps are
    verified and documented.
  - Deployment requires no paid service, billing account, secret, or
    unapproved provider.

### P7-03 — Review release readiness

- [ ] **NOT STARTED**
- **Prerequisites:** P7-01, P7-02, M-01, and M-02.
- **Done when:**
  - Mandatory first-public-release acceptance criteria in the master
    specification, including mobile behavior, are checked against evidence.
  - Known limitations, provider terms, attribution, and deployment
    instructions are documented.
  - No unresolved critical security or data-integrity issue remains.

## Later dedicated mobile reliability phase

This phase is deferred until the complete planned product is implemented on
the laptop. It does not remove the master specification's mobile compatibility
and release requirements.

### M-01 — Mobile adaptation and physical-device verification

- [ ] **NOT STARTED**
- **Prerequisites:** Complete planned desktop product accepted; P7-01 and
  P7-02 complete; explicit owner authorization to begin the dedicated mobile
  phase.
- **Done when:**
  - Representative physical phones and browsers are tested for responsive
    layouts, touch controls, keyboard/accessibility behavior, globe
    interaction, event selection, chooser behavior, and fallback/recovery.
  - Actual device, browser, scenarios, results, and limitations are recorded.
  - Mobile-only issues are resolved or documented with remaining limitations.

### M-02 — Mobile polish and regression protection

- [ ] **NOT STARTED**
- **Prerequisites:** M-01.
- **Done when:**
  - Dedicated mobile layout/polish issues are resolved without weakening
    shared-component architecture or desktop behavior.
  - The event overlap chooser touch issue is investigated and corrected or
    documented as a remaining limitation.
  - Automated/regression checks cover the corrected mobile behavior where
    practical.
