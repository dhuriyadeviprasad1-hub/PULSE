# PULSE Development Progress

This is the detailed, evidence-based record of implementation progress. The
[master specification](../PULSE_MASTER_SPEC.md) defines product scope and
acceptance criteria; [TASKS.md](./TASKS.md) tracks ordered work items.

**Last updated:** 2026-12-27

## 1. Current phase

**Phase 0 — Discovery and project foundation: VERIFIED.**
**Phase 1 — Visual foundation and globe: RESEARCH VERIFIED; IMPLEMENTATION
NOT STARTED.** P1-01 and P1-02 are verified. P1-03 requires separate explicit
owner implementation approval.

## 2. Current development status

The minimal React + TypeScript + Vite foundation and its Phase 0 checks are
verified. On 2026-12-27 the owner provisionally approved Globe.GL with
`react-globe.gl` as the library baseline and provisionally approved particles
with custom screen-space picking for desktop evidence only. Desktop-first
development is approved; mobile usability remains a release requirement.
P1-01 is verified as a research/approval task; production implementation is
not authorized. P1-02 verified a local procedural Earth material with no
external assets for the first neutral globe. No Phase 1 application code or
product feature is implemented. See [TASKS.md](./TASKS.md) for execution
status.

## 3. What currently works

- `npm ci` installs the pinned dependencies from the npm lockfile.
- `npm run dev` starts the Vite development server.
- The React shell displays the PULSE identity, tagline, and honest
  under-development state.
- The shell was viewed in the integrated browser at desktop and 375px mobile
  widths; the mobile document had no horizontal overflow.
- `npm run preview` serves the production build.
- Strict TypeScript checking, ESLint, the initial Vitest/React Testing
  Library tests, and the production build run successfully.

## 4. What is not implemented

- Globe rendering, Earth assets, markers, or map controls.
- Live or fixture-driven event feeds and event details.
- Data providers, provider adapters, event normalization, cache, or refresh.
- Search, filters, timeline, settings, explanations, or local preferences.
- End-to-end tests, deployment, or PWA functionality.

No live events are shown and no external provider is integrated or approved.

## 5. Known bugs and limitations

- No application bug has been observed in the Phase 0 shell.
- Only the initial shell has been manually checked in the browser. The
  broader cross-browser/device, accessibility, offline, and failure-mode
  matrix in the master specification has not been performed.
- Globe performance was measured only in a disposable Globe.GL prototype on
  one Apple M5 desktop machine. A 375×812 viewport was emulated on that same
  machine; actual mobile hardware, lower-end devices, texture costs, context
  loss, and GPU completion time remain unmeasured. See
  [ADR-003](./DECISIONS.md#adr-003-globe-technology-and-phase-1-visual-architecture).
- Limited desktop-generated mouse checks in the disposable custom-picker
  prototype selected an isolated fixture and allowed intended close-pair and
  exact-overlap events to be chosen. These individual checks are not a
  repeated accuracy study and do not verify drag suppression or touch.
- The latest verification used Node.js `24.21.0`; the official Node release
  page listed `24.24.0` as the current Node 24 LTS patch. The installed
  version meets the configured engine requirements; update it before ongoing
  development.
- `npm ci` reported zero vulnerabilities and emitted a non-blocking warning
  that the optional `fsevents` install script was not approved. Dev, test,
  and build checks succeeded without changing script permissions.

## 6. Last verified test/build results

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

The tests cover the main landmark, PULSE identity/tagline, and non-live
placeholder only. They do not verify future product features.

Documentation-only decision/status updates on 2026-12-27 passed
`git diff --check`. No application tests, lint, typecheck, or build were run
because no source code or dependencies changed.

## 7. Completed milestones

- Established the initial repository documentation and React/TypeScript/Vite
  foundation.
- Verified Phase 0 dependency installation, tests, lint, typecheck, build,
  dev server, preview, and initial browser rendering.
- Added this task tracker and the mandatory AI agent contract.
- Verified P1-01 approval boundaries and P1-02's procedural, no-external-asset
  decision; no Phase 1 implementation was authorized.

## 8. Current blockers

No blocker remains for P1-01 or P1-02. P1-03 application implementation
requires separate explicit owner approval; library and provisional marker
method approvals do not grant it. The first working globe-selection milestone
must pass the P1-04 automated interaction tests and a recorded physical-phone
smoke test before work proceeds beyond that milestone.

## 9. Immediate next task

**Current task: P1-02 — Verify Earth imagery and geographic asset choices:
VERIFIED on 2026-12-27.** Next planned is P1-03, NOT STARTED; it requires
separate explicit owner implementation approval. Await owner review before
proceeding.

## 10. Environment configuration

The current application and configuration do not require environment
variables. `.env.example` is not currently necessary; introduce it only when
the first legitimate environment variable is required. Never place actual
secrets in an example file, and do not expose secrets through Vite client
variables.

## 11. P1-01/P1-02 decision and evidence status

- **Library approval:** The owner provisionally approved Globe.GL with
  `react-globe.gl` as the library baseline on 2026-12-27. No dependency has
  been added; adoption still requires separate implementation approval and
  the in-scope dependency checks.
- **Development approach:** Desktop-first development is approved. Mobile
  usability remains a release requirement and a physical-phone smoke test is
  required at the first working globe-selection milestone.
- **Marker method:** Particles with custom screen-space picking are approved
  provisionally for desktop evidence only. Keep the picker replaceable inside
  `GlobeView` and application selection state authoritative. Exact overlaps
  require explicit disambiguation. This does not authorize code changes.
- **P1-01 status:** **VERIFIED** as a research and owner-approval task.
- **P1-02 status:** **VERIFIED** with a local procedural Earth material for
  the first neutral globe and no external imagery, country-boundary, tile, or
  other asset. Optional external assets remain deferred pending their own
  license, attribution, size, hosting, and offline review.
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
- **Unmeasured:** Three.js/Cesium comparative benchmarks; physical mobile
  performance and touch accuracy; low-end devices; final texture, labels,
  sustained memory, WebGL context loss, and accessible fallback behavior.
- **Cost/assets:** No provider or external image/geographic asset is approved.
  The first neutral globe uses a procedural material, avoiding third-party
  license, attribution, hosting, and offline dependencies. Cesium ion and
  hosted tiles are not part of the proposal.
- **Research environment:** The temporary prototype and its installed
  packages were outside the repository and are not part of PULSE.

## 12. Tracking note

The setup checkboxes in the master specification remain unchanged as part of
that authoritative baseline. Current execution status and evidence are
tracked here and in [TASKS.md](./TASKS.md); neither tracking file changes
product requirements.
