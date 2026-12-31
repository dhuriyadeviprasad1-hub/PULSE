# PULSE Development Progress

This is the detailed, evidence-based record of implementation progress. The
[master specification](../PULSE_MASTER_SPEC.md) defines product scope and
acceptance criteria; [TASKS.md](./TASKS.md) tracks ordered work items.

**Last updated:** 2026-12-31

## 1. Current phase

**Phase 0 — Discovery and project foundation: VERIFIED.**
**Phase 1 — Visual foundation and globe: P1-01/P1-02/P1-03 VERIFIED.**
The owner approved the bounded P1-03 implementation and reported completing
a physical-device smoke test on 2026-12-31.

## 2. Current development status

The minimal React + TypeScript + Vite foundation and its Phase 0 checks are
verified. On 2026-12-27 the owner provisionally approved Globe.GL with
`react-globe.gl` as the library baseline and provisionally approved particles
with custom screen-space picking for desktop evidence only. Desktop-first
development is approved; mobile usability remains a release requirement. On
2026-12-31 the owner separately approved P1-03 with explicit dependency,
implementation, verification, and exclusion boundaries. The owner reports
that a physical Android device was tested through the Vite development server
over local Wi-Fi and that the globe works smoothly. P1-03 is VERIFIED; marker
selection and all dashboard/data features remain unimplemented. See
[TASKS.md](./TASKS.md) for execution status.

## 3. What currently works

- `npm ci` installs the pinned dependencies from the npm lockfile.
- `npm run dev` starts the Vite development server.
- The React shell displays the PULSE identity and tagline around the globe;
  no event data is connected.
- The shell was viewed in the integrated browser at desktop and 375px mobile
  widths; the mobile document had no horizontal overflow.
- The production preview renders a local procedural Earth globe with rotation,
  zoom, reset, responsive resizing, and reduced-motion support.
- The empty-data message remains visible without event fixtures or providers.
- WebGL-unavailable, context-loss, and failed globe-chunk states show a
  retryable explanation; context restoration recovers the globe.
- Production-browser checks found no external runtime network requests.
- The owner reports a physical Android-device smoke test over local Wi-Fi via
  the Vite development server and observed that the globe works smoothly; no
  device model, browser, scenario results, or measurements were reported.
- `npm run preview` serves the production build.
- Strict TypeScript checking, ESLint, the initial Vitest/React Testing
  Library tests, and the production build run successfully.

## 4. What is not implemented

- Event markers, custom screen-space picking, live or fixture-driven event
  feeds and event details, or event selection.
- Data providers, provider adapters, event normalization, cache, or refresh.
- Search, filters, timeline, settings, explanations, or local preferences.
- End-to-end tests, deployment, or PWA functionality.

No live events are shown and no external provider is integrated or approved.

## 5. Known bugs and limitations

- The production globe was manually checked in integrated Chromium. The owner
  also reports testing on a physical Android device over local Wi-Fi and
  observing that the globe works smoothly. Device model, browser, individual
  scenarios, and measurements were not reported. Firefox, Safari, and lower-end
  hardware remain unverified.
- The broader accessibility, offline, and cross-browser/device matrix in the
  master specification remains outstanding.
- Globe performance was measured only in a disposable Globe.GL prototype on
  one Apple M5 desktop machine. A 375×812 viewport was emulated on that same
  machine; mobile hardware, lower-end devices, and GPU completion time remain
  unmeasured. Production context-loss recovery was checked only in Chromium.
  See
  [ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).
- Limited desktop-generated mouse checks in the disposable custom-picker
  prototype selected an isolated fixture and allowed intended close-pair and
  exact-overlap events to be chosen. These individual checks are not a
  repeated accuracy study and do not verify drag suppression or touch.
- The latest verification used Node.js `24.21.0`; the official Node release
  page listed `24.24.0` as the current Node 24 LTS patch. The installed
  version meets the configured engine requirements; update it before ongoing
  development.
- The lazily loaded globe chunk is 2,077.44 kB minified / 583.98 kB gzip;
  Vite emitted its standard >500 kB chunk warning. The application entry
  chunk is 224.05 kB minified / 70.51 kB gzip.
- `npm ci` reported zero vulnerabilities and emitted a non-blocking warning
  that the optional `fsevents` install script was not approved. Dev, test,
  and build checks succeeded without changing script permissions.

## 6. Verification results

Verified on 2026-12-26:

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

The original tests covered the main landmark, PULSE identity/tagline, and
non-live placeholder. The current four tests cover the application landmark,
identity, empty-data message, and WebGL-unavailable fallback; they do not
exercise the actual WebGL renderer, which was checked manually in Chromium.

P1-03 verification on 2026-12-31:

| Command/check | Result |
| --- | --- |
| `npm ci` | Passed; 242 packages installed, 0 vulnerabilities. npm emitted a non-blocking warning that the optional `fsevents` install script was not approved. |
| `npm test` | Passed; 1 test file, 4 tests. |
| `npm run lint` | Passed. |
| `npm run typecheck` | Passed. |
| `npm run build` | Passed; 145 modules transformed. Vite emitted its >500 kB chunk warning. |
| `npm audit --omit=dev --audit-level=low` | Passed; 0 vulnerabilities. |
| Production preview HTTP check | Passed; returned HTTP 200. |
| Desktop browser interaction | Passed in integrated Chromium: globe render, pointer drag, wheel zoom, zoom limits, and reset exercised. |
| Responsive resize/mobile emulation | Passed at 375×812 with canvas resize, no horizontal overflow, and page scrolling. |
| Touch emulation | Passed for touch-pointer drag and two-touch pinch in Chromium; not a physical-device test. |
| Reduced-motion emulation | Passed; reduced-motion preference and transition duration observed. |
| WebGL unavailable | Passed with WebGL 2 creation intercepted; explanation and retry control visible. |
| WebGL context loss/restoration | Passed using `WEBGL_lose_context`; fallback appeared on loss and cleared after restoration. |
| Globe chunk load failure | Passed by aborting lazy chunk request; Retry recovered after restoring the request. |
| External runtime requests | None observed in production-browser checks; no off-origin resource URLs were observed. |
| Physical-device smoke test | Owner reports physical Android testing through Vite development server over local Wi-Fi and that the globe works smoothly; no model, browser, scenario outcomes, or measurements reported. |
| `git diff --check` | Passed. |

## 7. Completed milestones

- Established the initial repository documentation and React/TypeScript/Vite
  foundation.
- Verified Phase 0 dependency installation, tests, lint, typecheck, build,
  dev server, preview, and initial browser rendering.
- Added this task tracker and the mandatory AI agent contract.
- Verified P1-01 approval boundaries and P1-02's procedural, no-external-asset
  decision.
- Implemented and verified the bounded P1-03 neutral globe and failure
  handling; physical-device report and broader remaining QA are recorded here.

## 8. Current blockers

P1-03 has no remaining task-specific blocker and is VERIFIED against its
acceptance criteria. Broader cross-browser, accessibility, and low-end
hardware QA remains outstanding. The first working globe-selection milestone
still requires its own interaction tests and recorded physical-phone evidence.

## 9. Immediate next task

**P1-03 — Implement the globe and its fallback: VERIFIED on 2026-12-31.**
P1-03 closeout is complete. No further implementation is included in this
commit.

## 10. Environment configuration

The current application and configuration do not require environment
variables. `.env.example` is not currently necessary; introduce it only when
the first legitimate environment variable is required. Never place actual
secrets in an example file, and do not expose secrets through Vite client
variables.

## 11. P1-01/P1-03 decision and evidence status

- **Library approval:** The owner provisionally approved Globe.GL with
  `react-globe.gl` as the library baseline on 2026-12-27 and separately
  approved bounded P1-03 implementation on 2026-12-31. P1-03 pins
  `globe.gl` 2.46.2 and `react-globe.gl` 2.38.0. Both report MIT licenses;
  the production dependency tree also includes ISC, Apache-2.0, Unlicense,
  0BSD, and `(MPL-2.0 OR Apache-2.0)` licenses. `npm audit --omit=dev
  --audit-level=low` reported zero vulnerabilities. Preserve applicable
  third-party notices if the bundled application is distributed.
- **Development approach:** Desktop-first development is approved. Mobile
  usability remains a release requirement. For P1-03, the owner reports a
  physical Android test over local Wi-Fi through the Vite development server
  and observed that the globe works smoothly; no device model, browser,
  scenario results, or measurements were reported.
- **Marker method:** Particles with custom screen-space picking are approved
  provisionally for desktop evidence only. Keep the picker replaceable inside
  `GlobeView` and application selection state authoritative. Exact overlaps
  require explicit disambiguation. P1-03 approval did not include markers or
  picking.
- **P1-01 status:** **VERIFIED** as a research and owner-approval task.
- **P1-02 status:** **VERIFIED** with a local procedural Earth material for
  the first neutral globe and no external imagery, country-boundary, tile, or
  other asset. Optional external assets remain deferred pending their own
  license, attribution, size, hosting, and offline review.
- **P1-03 status:** **VERIFIED.** The bounded owner-approved scope passed the
  automated checks and Chromium interactions listed above. The owner reports
  the physical Android globe smoke test over local Wi-Fi via the Vite
  development server was smooth; scenario-level outcomes and measurements
  were not supplied. Broader QA remains outstanding.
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
- **Touch gate:** Physical-phone testing of the custom picker, drag/rotation
  suppression, and multi-finger behavior remains pending. Preserve the
  disposable prototype and its server until the owner explicitly authorizes
  cleanup.
- **Unmeasured:** Three.js/Cesium comparative benchmarks; quantitative
  physical-mobile performance and touch accuracy; low-end devices; final
  texture, labels, sustained memory, and the broader accessibility/offline
  matrix. P1-03 context-loss recovery and fallback were exercised in Chromium.
- **Cost/assets:** No provider or external image/geographic asset is approved.
  The first neutral globe uses a procedural material, avoiding third-party
  license, attribution, hosting, and offline dependencies. Cesium ion and
  hosted tiles are not part of the proposal.
- **Research environment:** The temporary prototype and its installed
  packages were outside the repository and are not part of PULSE.

## 12. Tracking note

**Non-blocking visual follow-up:** The current procedural Earth has a low-poly
appearance. Track a visual refinement in a later milestone; no texture or
rendering changes are part of P1-03 closeout.

The setup checkboxes in the master specification remain unchanged as part of
that authoritative baseline. Current execution status and evidence are
tracked here and in [TASKS.md](./TASKS.md); neither tracking file changes
product requirements.
