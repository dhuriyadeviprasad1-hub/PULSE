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
provisionally approved Globe.GL with `react-globe.gl` as the Phase 1 library
baseline and provisionally approved particles with custom screen-space
picking as the desktop-first marker method. Desktop-first development is
approved; mobile usability remains a release requirement and a gate at the
first working globe-selection milestone. These approvals do not authorize
application implementation. The master specification's verification register
also remains open for data-provider terms, place search, hosting eligibility,
optional local AI, and PWA scope before their relevant implementation.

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

## ADR-003: Globe technology and Phase 1 visual architecture

- **Status:** **P1-01 verified with bounded approvals; P1-03 separately
  authorized and verified.**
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
  usability remains a release requirement and must pass the first working
  globe-selection milestone's physical-phone smoke test.
- **Marker-method approval:** Provisionally use particle markers with custom
  screen-space candidate picking and explicit disambiguation, based on desktop
  evidence only. Keep the picker replaceable inside `GlobeView`; application
  state remains authoritative for selected event identity. Do not arbitrarily
  choose among exact-overlap events; offer an event chooser.
- **Implementation approval:** On 2026-12-31 the owner separately approved
  the bounded P1-03 neutral globe and fallback. That authorization did not
  include event markers, picking, or later tasks. Reconsider the provisional
  method if acceptance criteria fail or target-device evidence shows it is
  unsuitable.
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
approval on 2026-12-31 did not authorize marker selection. The owner reports
that the P1-03 globe works smoothly on a physical Android device; custom-picker
mobile behavior remains unverified and mobile usability remains a release
requirement.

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
