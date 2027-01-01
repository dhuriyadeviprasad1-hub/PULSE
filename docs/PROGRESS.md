# PULSE Development Progress

This is the detailed, evidence-based record of implementation progress. The
[master specification](../PULSE_MASTER_SPEC.md) defines product scope and
acceptance criteria; [TASKS.md](./TASKS.md) tracks ordered work items.

**Last updated:** 2026-12-31

## 1. Current phase

**Phase 0 — Discovery and project foundation: VERIFIED.**
**Phase 1 — Visual foundation and globe: P1-01/P1-02/P1-03 VERIFIED;
P1-04 IMPLEMENTED — NOT VERIFIED.** The owner approved the bounded P1-03
implementation and subsequently reported completing its physical-device
smoke test on 2026-12-31. P1-04 implementation was explicitly authorized on
2026-12-31. Its desktop verification is **VERIFIED — OWNER ACCEPTED**;
mobile verification is deferred.

**Phase 2 — USGS earthquakes: P2-01/P2-02 VERIFIED; P2-03 VERIFIED — WITH PUBLICATION RESTRICTION.**
P2-01 approved the official `all_day.geojson` summary feed with conditions
for USGS attribution and third-party contributor licensing. P2-02 implemented
and tested the isolated adapter without activating live UI display. P2-03
implemented application-side lifecycle/UI integration and was owner-accepted
for desktop behavior with public live display still restricted.

**Supporting milestone GQ-01 — Globe and UI Visual Quality: IN PROGRESS.**
The owner-approved roadmap addition is documented before P3-02 implementation.
GQ-01 is not a new numbered phase. GQ-01A is VERIFIED — AUDIT COMPLETE:
current repository inspection found no genuine application-to-renderer
coupling problem requiring a code correction. GQ-01B Concept B Cinematic
Intelligence prototype is IMPLEMENTED — NOT VERIFIED and ready for owner
visual review. The exact owner-authorized NASA September 2004 JPEG now
replaces the procedural texture reference; existing lighting, atmosphere,
camera, markers and UI remain unchanged. GQ-01C remains blocked until the
owner explicitly approves the working prototype. P3-02 implementation
remains deferred until GQ-01 acceptance and still requires explicit owner
start authorization.

**GQ-01E continuous-space Observatory UI: IMPLEMENTED — NOT VERIFIED.**
The owner-approved continuous-space desktop-first shell is implemented.
The full page uses one near-black background; the header carries PULSE,
tagline and quiet fixture status; the left column has real checkbox layers
with shapes, colours and counts; the centre globe stays between the side
columns; the right event list scrolls independently and details sit beneath
it; selected rows scroll into view; and the footer carries NASA imagery and
information-discovery attribution. Existing Globe.GL/react-globe.gl,
event models/providers/selection/picking/far-side/drag/overlap/camera/
publication behavior remains unchanged. GQ-01E owner visual acceptance is
pending.

## 2. Current development status

The minimal React + TypeScript + Vite foundation and its Phase 0 checks are
verified. On 2026-12-27 the owner provisionally approved Globe.GL with
`react-globe.gl` as the library baseline and provisionally approved particles
with custom screen-space picking for desktop evidence only. The master
specification now defines Desktop First. Mobile Later. as authoritative;
mobile usability remains a final-release requirement. On
2026-12-31 the owner separately approved P1-03 with explicit dependency,
implementation, verification, and exclusion boundaries. The owner reports
that a physical Android device was tested through the Vite development server
over local Wi-Fi and that the globe works smoothly. P1-03 is VERIFIED;
marker selection was outside P1-03. P1-04 now implements fixture-based
markers, category layers, accessible event list/details, and custom screen-
space picking. Desktop verification is **VERIFIED — OWNER ACCEPTED**.
Mobile verification is deferred; see [TASKS.md](./TASKS.md).

On 2026-12-31 the owner approved a stronger desktop-first development
strategy: prioritize desktop/laptop UI, globe quality, interactions, event
exploration, and planned product functionality until the complete planned
product is implemented on the laptop. Primary visual and functional
verification is desktop-first. Mobile compatibility remains required:
responsive layouts, sensible breakpoints, touch-compatible controls where
practical, keyboard accessibility, and shared components that do not assume
desktop-only behavior must continue. Comprehensive mobile testing,
mobile-specific polish, phone optimization, and dedicated mobile-only
investigation/correction are deferred to a later mobile reliability phase.

## 3. What currently works

- `npm ci` installs the pinned dependencies from the npm lockfile.
- `npm run dev` starts the Vite development server.
- The React shell displays the PULSE identity and tagline around the globe;
  no event data is connected.
- The shell was viewed in the integrated browser at desktop and 375px mobile
  widths; the mobile document had no horizontal overflow.
- The production preview renders a local procedural Earth globe with
  rotation, zoom, reset, resizing, and reduced-motion support.
- Deterministic local fixtures render category-colored particle markers.
- Category visibility updates the globe and accessible event list together.
- The event list and details stay outside `GlobeView`; marker/list selection
  shares app-level state, focuses the globe, and closing details restores the
  prior globe view and filter state.
- Empty fixture and filter results show an explicit no-events state.
- WebGL-unavailable, context-loss, and failed globe-chunk states show a
  retryable explanation; context restoration recovers the globe.
- The list and details remain usable during WebGL unavailability and context
  loss.
- Screen-space picking excludes globe-occluded markers, suppresses drags,
  cancelled gestures and multi-pointer gestures, and opens an accessible
  chooser for close/overlapping candidates.
- Production-browser checks found no external runtime network requests.
- Current development-browser checks found no external runtime requests.
- The owner reports a physical Android-device smoke test over local Wi-Fi
  using the Vite development server and observed that the globe works
  smoothly. No model, browser, individual scenario results, or measurements
  were reported.
- `npm run preview` serves the production build.
- Strict TypeScript checking, ESLint, 25 Vitest/React Testing Library tests,
  and the production build run successfully.

## 4. What is not implemented

- Data providers, provider adapters, event normalization, cache, or refresh.
- Search, timeline, settings, explanations, or local preferences.
- End-to-end tests, deployment, or PWA functionality.

All displayed records are explicitly labelled local fixtures; no live event
data or external provider is integrated.

## 5. Known bugs and limitations

- The production globe was manually checked in integrated Chromium. The
  owner also reports testing on a physical Android device over local Wi-Fi
  and observing that the globe works smoothly. The device model, browser,
  individual scenario results, and measurements were not reported. Firefox,
  Safari, and lower-end hardware remain unverified.
- The broader accessibility, offline, and cross-browser/device matrix in the
  master specification remains outstanding.
- **Known mobile issue — event overlap chooser:** The event overlap chooser
  appears briefly and disappears automatically during touch interaction on
  mobile. Dedicated investigation/correction is deferred to the later mobile
  reliability phase unless the same issue also affects desktop. Existing
  desktop selection behavior remains preserved. Do not claim mobile picking
  is fully verified.
- P1-04 mobile verification has not been performed. Its actual device,
  browser, tap scenarios, results, and limitations are deferred to the
  dedicated mobile phase.
- **Policy resolution:** The owner explicitly authorized updating the master
  specification on 2026-12-31. The Desktop First. Mobile Later. policy now
  takes precedence over conflicting mobile timing, milestone verification,
  and physical-device testing requirements during desktop completion.
  P1-04 remains overall `IMPLEMENTED — NOT VERIFIED`; mobile verification is
  deferred, while desktop acceptance permits subsequent desktop milestones.
- Forced context restoration recovered the globe and custom chooser picking,
  but the integrated browser emitted WebGL `INVALID_OPERATION` resource-delete
  warnings during restoration. No visible or interaction failure was observed;
  confirm whether the warnings recur on target browsers during phone testing.
- Globe performance was measured only in a disposable Globe.GL prototype on
  one Apple M5 desktop machine. A 375×812 viewport was emulated on that same
  machine; no quantitative performance measurements were reported for mobile
  hardware, and lower-end device behavior and GPU completion time remain
  unmeasured. The production procedural texture and context-loss recovery
  were checked only in the integrated browser. See
  [ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).
- Limited desktop-generated mouse checks in the disposable custom-picker
  prototype selected an isolated fixture and allowed intended close-pair and
  exact-overlap events to be chosen. These individual checks are not a
  repeated accuracy study and do not verify drag suppression or touch.
- The latest verification used Node.js `24.21.0`; the official Node release
  page listed `24.24.0` as the current Node 24 LTS patch. The installed
  version meets the configured engine requirements; update it before ongoing
  development.
- The latest build's lazily loaded globe chunk is 2,081.29 kB minified /
  585.48 kB gzip.
  Vite reports its standard >500 kB chunk warning. The application entry
  chunk is 230.74 kB minified / 72.45 kB gzip; the globe is split from that
  initial entry.
- **Non-blocking visual follow-up for a later milestone:** The current local
  procedural Earth has a low-poly appearance. Track this as a separate visual
  refinement. GQ-01 now formally owns this visual refinement follow-up;
  P1-04 added event markers but did not change the Earth material or texture
  to address its appearance.
- `npm ci` reported zero vulnerabilities and emitted a non-blocking warning
  that the optional `fsevents` install script was not approved. Dev, test,
  and build checks succeeded without changing script permissions.

## 6. Verification results

Phase 0 verification on 2026-12-26:

| Command/check | Result |
| --- | --- |
| `npm ci` | Passed; lockfile install completed, 0 vulnerabilities reported. |
| `npm test` | Passed; 1 test file, 3 tests. |
| `npm run lint` | Passed. |
| `npm run typecheck` | Passed. |
| `npm run build` | Passed; TypeScript check and Vite 8.4.6 production build. |
| `npm run dev -- --host 127.0.0.1` | Passed; HTTP 200 and browser-rendered shell. |
| `npm run preview -- --host 127.0.0.1` | Passed; HTTP 200. |
| Browser viewport check | Passed at 375px mobile width without horizontal overflow. |
| `git diff --check` | Passed. |

The Phase 0 tests covered the main landmark, PULSE identity/tagline, and
non-live placeholder. P1-03's four tests covered the application landmark,
identity, empty-data message, and WebGL-unavailable fallback.

P1-03 verification on 2026-12-31:

| Command/check | Result |
| --- | --- |
| `npm ci` | Passed; 242 packages installed, 0 vulnerabilities. npm emitted a non-blocking warning that the optional `fsevents` install script was not approved. |
| `npm test` | Passed; 1 test file, 4 tests. |
| `npm run lint` | Passed. |
| `npm run typecheck` | Passed. |
| `npm run build` | Passed; 145 modules transformed. Vite emitted its >500 kB chunk warning; sizes are recorded above. |
| `npm audit --omit=dev --audit-level=low` | Passed; 0 vulnerabilities. |
| Production preview HTTP check | Passed; `curl -sS -D - http://127.0.0.1:4173/ -o /dev/null` returned HTTP 200. |
| Desktop browser interaction | Passed in integrated Chromium: globe rendered; pointer drag changed the view; wheel zoom, zoom limits, and reset were exercised. |
| Responsive resize and mobile emulation | Passed at 375×812: canvas resized with its container, document width remained 375px with no horizontal overflow, and the emulated page scrolled. |
| Touch emulation | Passed for touch-pointer drag and a two-touch pinch gesture in Chromium. This is not a physical-device test. |
| Reduced-motion emulation | Passed: `prefers-reduced-motion` was active and reduced CSS transition duration was observed. |
| WebGL unavailable | Passed with WebGL 2 context creation intercepted: no canvas was mounted; explanation and retry control were visible. |
| WebGL context loss/restoration | Passed using `WEBGL_lose_context`: fallback appeared on loss and cleared after restoration. |
| Globe chunk load failure | Passed by aborting the lazy chunk request: fallback appeared; after restoring the request, Retry reloaded and recovered the globe. |
| External runtime requests | None observed in the production browser; resource URLs outside the local origin were empty. |
| Physical-device smoke test | Completed according to the owner's report: a physical Android device was tested through the Vite development server over local Wi-Fi; the owner observed that the globe works smoothly. Device model, browser, individual scenario results, and measurements were not reported. |
| `git diff --check` | Passed. |

P1-04 automated and browser verification on 2026-12-31:

| Command/check | Result |
| --- | --- |
| `npm test` | Passed; 3 test files, 25 tests. Covers zero/one/many fixtures, isolated and far-side picking, exact/close chooser cases, empty taps, drag/cancel/pinch suppression, chooser keyboard/dismissal, synchronized selection, filtering clear, view/filter restoration, fallback/list availability, context-loss recovery, and fresh projections. |
| `npm run lint` | Passed. |
| `npm run typecheck` | Passed. |
| `npm run build` | Passed; 148 modules transformed. Vite emitted the >500 kB chunk warning; current sizes are recorded above. |
| Desktop interaction | Passed in the integrated browser: list selection opened details and focused the globe; a canvas tap at overlapping fixtures opened a three-candidate chooser; keyboard Escape dismissed it; choosing a candidate synchronized details; hiding its category cleared selection; a canvas drag did not open the chooser. |
| Responsive browser check | Passed at a 390×844 viewport: document width was 390px, canvas width 348px, and the event exploration panel remained visible at 350px wide. This is viewport emulation, not a physical-device test. |
| Failed globe-chunk load and retry | Passed in the integrated browser: aborting the lazy renderer module displayed the explanation and Retry control while all six event rows remained available; removing the abort and retrying restored the globe and retained the event list. The induced module-load error appeared in the console as expected. |
| WebGL context loss/restoration | Passed using `WEBGL_lose_context`: the fallback appeared while all six event rows remained available, then disappeared after restoration. After resize, tapping the focused overlapping fixtures reopened the three-candidate chooser. The integrated browser emitted WebGL `INVALID_OPERATION` resource-delete warnings during restoration; no visible or interaction failure was observed. |
| Runtime network check | No external resource URLs were observed in the integrated development browser. |
| Physical-phone tap test | Deferred. No P1-04 physical-device test was performed or reported during this implementation; dedicated mobile verification is deferred. |

## 7. Completed milestones

- Established the initial repository documentation and React/TypeScript/Vite
  foundation.
- Verified Phase 0 dependency installation, tests, lint, typecheck, build,
  dev server, preview, and initial browser rendering.
- Added this task tracker and the mandatory AI agent contract.
- Verified P1-01 approval boundaries and P1-02's procedural, no-external-asset
  decision.
- Implemented and verified the bounded P1-03 neutral globe and failure
  handling. The owner-reported physical-device result and broader remaining
  QA are recorded below.
- Implemented P1-04 local-fixture event exploration; automated and desktop
  checks passed. P1-04 remains overall IMPLEMENTED — NOT VERIFIED because
  mobile verification and final release readiness remain incomplete.

## 8. Current blockers

P1-03 has no remaining task-specific blocker and is VERIFIED against its
acceptance criteria. Broader cross-browser, accessibility, and low-end
hardware QA remains outstanding. P1-04 implementation is complete and
desktop evidence exists. P2-01 and subsequent desktop milestones may proceed
after P1-04 desktop acceptance. P1-04 overall remains not verified because
mobile verification and final release readiness remain incomplete.

P2-01 has no implementation blocker. It is VERIFIED as a research/approval
task. The official Feed Lifecycle Policy URL currently returns 404, and the
direct official Copyrights and Credits page returned 403 from this environment;
the official copyright content was retrieved through a text-rendering proxy.
Both URLs should be rechecked immediately before P2-02 integration.

## 9. Immediate next task

**Next action: Owner inspection of the GQ-01B Cinematic Intelligence prototype,
then explicit approval to begin GQ-01C.**

The continuous-space GQ-01E implementation is ready for owner review. It is
not final acceptance. Exact 1440×900 and 1280×720 selected and long-list
screenshots were captured. Automated full tests, typecheck, lint and
production build passed. Direct camera focus/restoration assertions were
added. A manual integrated-browser selected-state check did not visibly
focus the Seattle network fixture; the existing camera focus/restore code
was not changed, and this limitation remains for owner review.

GQ-01A audit is complete with no source-code correction. GQ-01B prototype
is implemented but not final or accepted. The exact NASA September 2004
JPEG download succeeded and is now the local surface texture. GQ-01 is now
the required roadmap
milestone before P3-02. GQ-01C cannot begin until the owner explicitly
approves the working prototype. P3-02 remains on hold and is not the next
implementation action. P3-02 scope remains documented, but explicit owner
start authorization after GQ-01 acceptance is still required.
P3-01 is VERIFIED as research/approval only. MET Norway Locationforecast is
the selected primary global weather provider. NOAA/NWS remains optional
US-only supplemental and deferred. Open-Meteo is excluded under the current
decision. EONET is APPROVED WITH CONDITIONS for technical visualization,
but unrestricted public live display/redistribution remains blocked pending
metadata display/reuse rights and third-party source/contributor rights.
Global severe-weather alerts have no approved provider. P2-03 publication
restriction remains intact. P2-04 remains deferred and is not a P3-02
prerequisite. P3-02 implementation does not begin as part of this roadmap
clarification.
Do not mark P1-04 overall VERIFIED before mobile verification and final
release readiness are complete.

## 10. Environment configuration

The current application and configuration do not require environment
variables. `.env.example` is not currently necessary; introduce it only when
the first legitimate environment variable is required. Never place actual
secrets in an example file, and do not expose secrets through Vite client
variables.

## 11. P1-01/P1-03/P1-04 decision and evidence status

- **Library approval:** The owner provisionally approved Globe.GL with
  `react-globe.gl` as the library baseline on 2026-12-27 and approved bounded
  P1-03 implementation on 2026-12-31. The implementation pins `globe.gl`
  2.46.2 and `react-globe.gl` 2.38.0; both registry metadata and upstream
  repositories report MIT licenses. Latest upstream commits observed were
  2026-08-22 for `globe.gl` and 2026-05-16 for `react-globe.gl`; this slower
  cadence is a maintenance risk to monitor, not a blocker identified during
  this task. The installed production dependency tree contains MIT, ISC,
  Apache-2.0, Unlicense, 0BSD, and `(MPL-2.0 OR Apache-2.0)` packages.
  `npm audit --omit=dev --audit-level=low` reported zero vulnerabilities.
  Preserve applicable third-party notices if/when the bundled application is
  distributed; deployment and distribution are outside P1-03.
- **Development approach:** Desktop-first development is approved. Mobile
  usability remains a release requirement. For P1-03, the owner reports
  physical Android testing over local Wi-Fi via the Vite development server
  and observed that the globe works smoothly. Device model, browser,
  scenario-level results, and measurements were not reported.
- **Marker method:** P1-04 is authorized to use replaceable particle markers
  and custom screen-space picking inside `GlobeView`, with app-level selection
  authoritative and a chooser for exact/close overlaps. Physical-phone
  behavior is deferred to the dedicated mobile phase.
- **P1-01 status:** **VERIFIED** as a research and owner-approval task.
- **P1-02 status:** **VERIFIED** with a local procedural Earth material for
  the first neutral globe and no external imagery, country-boundary, tile, or
  other asset. Optional external assets remain deferred pending their own
  license, attribution, size, hosting, and offline review.
- **P1-03 status:** **VERIFIED.** The owner approved the bounded scope on
  2026-12-31. Automated checks and Chromium interactions passed. The owner
  reports testing on a physical Android device through the Vite development
  server over local Wi-Fi and observing that the globe works smoothly. No
  device model, browser, scenario-level results, or measurements were
  reported. Broader QA remains outstanding.
- **P1-04 status:** **IMPLEMENTED — NOT VERIFIED.** Implementation is
  complete. Desktop verification is **VERIFIED — OWNER ACCEPTED** on
  2026-12-31 after the read-only acceptance review. Mobile verification is
  deferred to the dedicated mobile phase. Overall mobile/release readiness
  remains incomplete.
  Deterministic local
  fixtures, category markers/layers, accessible event list/details,
  synchronized selection, focus/restore behavior, and the custom picker are
  implemented. Automated tests and desktop browser interactions passed.
  P2-01 may proceed after P1-04 implementation and desktop acceptance.
- **Desktop acceptance:** Owner accepted the P1-04 desktop gate on
  2026-12-31. This acceptance covers desktop acceptance only; P1-04 remains
  overall `IMPLEMENTED — NOT VERIFIED` until mobile verification and final
  release readiness are complete.
- **P2-01 status:** **VERIFIED.** Current official FDSN/GeoJSON feed
  documentation, ComCat event terms, live response headers/samples, CORS,
  cache behavior, latency/update cadence, limits, attribution, and licensing
  were reviewed. The official `all_day.geojson` summary feed was approved
  with conditions for MVP display. FDSN custom query remains deferred.
- **P2-02 status:** **VERIFIED.** The provider-isolated USGS adapter consumes
  the approved `all_day.geojson` endpoint, validates GeoJSON defensively,
  skips malformed features, normalizes supported fields into the shared
  `PulseEvent` model, preserves source identity/links/contributor identity,
  and uses typed errors. In-memory caching honors `Cache-Control`, validators,
  and 304 responses. Deterministic fixtures/tests cover valid records,
  missing optional properties, malformed features, invalid responses,
  network failures, HTTP errors, empty feeds, cache hits, and 304
  revalidation. P2-02 did not activate live public display or perform a live
  adapter call; live UI integration remains P2-03.
- **P2-03 status:** **VERIFIED — WITH PUBLICATION RESTRICTION.** Application-side USGS
  lifecycle, fail-closed publication policy, live/fixture merging, live status
  panel, refresh, source attribution/link/details, stale/error/empty/pending
  states, and cleanup/outdated-request protection are implemented. Default
  policy remains `NO_PUBLICATION`; no live record reaches public UI. Targeted
  P2-03 App/policy/lifecycle tests passed 28/28. Full suite passed 53/53.
  The existing GlobeRenderer lazy-loading test passed 3/3 independently.
  Prior full-suite repeated runs passed 2/2 before the default-adapter fix;
  after the fix, two full-suite attempts produced 51/52 because the existing
  lazy-loading test timed out, then the final full suite passed 53/53. Prior
  transient failures were
  environment/resource contention during lazy module startup, not a production
  regression. Desktop browser verification remains unavailable because the
  current browser environment timed out navigation and showed a blank page.
  Owner desktop verification explicitly confirmed live retrieval,
  rights-pending display, manual refresh and record-count updates, disabled
  live checkbox under default policy, fixture markers remaining visible,
  fixture marker selection, and fixture details. This status does not approve
  live public USGS earthquake display.
- **P2-04 rights follow-up:** A formal deferred milestone exists for explicit
  contributor/source publication-rights evidence and source-specific approval.
  It is not a prerequisite for P3-01.
- **Default-adapter fix:** The default `usgsAdapter` is now module-level and
  stable. The previous default parameter created a new adapter on every App
  render, changing the hook dependency and causing maximum-update-depth in the
  live-enabled browser. A regression test now asserts default adapter creation
  does not recur across rerenders.
- **Measured evidence:** The disposable prototype compared particles,
  merged cylinders, and unmerged cylinders with deterministic 1,000- and
  5,000-event fixtures. Corrected 60-frame structural counters, desktop
  pointer-selection trials, and their limits are recorded in
  [ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).
  Render-call CPU timing is not GPU timing.
- **Filter/update probe:** On the measured desktop, filtering 5,000 particle
  fixtures to 1,249 Civic events took 0.40 ms for filtering plus the
  Globe.GL data setter; a subsequent 50% timeline window retained 624 and
  took 0.30 ms. Physical-device and production scheduling costs remain
  unmeasured.
- **Scale:** The master specification defines no numeric expected marker
  count. The 1,000/5,000 cases are exploratory stress probes, not product
  targets.
- **Owner-reported phone evidence:** The built-in particle picker at precision
  2.0 produced 8/10 isolated hits and, for close amber, 3 correct and 9 wrong
  picks (all wrong picks selected violet). This does not test the custom
  screen-space picker.
- **Custom-picker desktop observations:** Individual automated mouse checks
  selected the isolated target, offered both exact-overlap events and allowed
  the intended one to be chosen, and offered/selected the intended close-A
  event. A geometric visibility probe accepted a near-side marker and excluded
  a far-side marker at the same projected position. A follow-up drag script
  did not complete its assertion after test coordinates became stale; drag
  suppression remains unverified. No repeatability or latency claim is made.
- **Touch gate:** Automated gesture tests cover drag, cancellation, and
  multi-pointer pinch suppression. The owner's P1-03 physical-device report
  is recorded above but contains no P1-04 tap scenarios. The P1-04 physical-
  phone tap test remains deferred to the dedicated mobile phase.
- **Unmeasured:** Three.js/Cesium comparative benchmarks; physical mobile
  performance and touch accuracy; low-end devices; sustained memory and
  cross-browser rendering. Context loss/restoration and fallback behavior
  were exercised in Chromium only.
- **Cost/assets:** No provider or external image/geographic asset is used.
  The neutral globe uses a local procedural SVG texture. Production-browser
  checks observed no external runtime requests. Cesium ion and hosted tiles
  are not part of the implementation.
- **Research environment:** The temporary prototype and its installed
  packages were outside the repository and are not part of PULSE.

## 12. Tracking note

The setup checkboxes in the master specification remain unchanged as part of
that authoritative baseline. Current execution status and evidence are
tracked here and in [TASKS.md](./TASKS.md); neither tracking file changes
product requirements.
