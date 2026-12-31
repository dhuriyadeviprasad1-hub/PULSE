# PULSE Project Tasks

This is the ordered implementation task tracker derived from the
[master specification](../PULSE_MASTER_SPEC.md). The specification remains
authoritative for scope and acceptance criteria. Detailed current status and
verification evidence are maintained in [PROGRESS.md](./PROGRESS.md).

## Status legend

- `[x] VERIFIED`: acceptance criteria and relevant verification passed.
- `[ ] IN PROGRESS`: actively being worked on; not yet complete.
- `[ ] BLOCKED`: cannot proceed; blocker must be recorded in
  [PROGRESS.md](./PROGRESS.md).
- `[ ] AWAITING APPROVAL`: research or proposal is prepared, but explicit
  project-owner approval is required before the task can be verified or
  implementation can proceed.
- `[ ] NOT STARTED`: planned, not yet begun.

Each task has a stable ID. Do not check a task as verified until its
acceptance criteria and required verification pass. Future phases remain
planned and are not design decisions.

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
  or full application architecture.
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
    desktop-first development on 2026-12-27. Mobile usability remains a release
    requirement. The subsequent bounded P1-03 approval is recorded below.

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
- **Evidence:** Automated and desktop-browser checks are recorded in
  [PROGRESS.md](./PROGRESS.md). On 2026-12-31 the owner reported testing a
  physical Android device through the Vite development server over local
  Wi-Fi and observed that the globe works smoothly. No device model, browser,
  scenario-level results, or measurements were reported. Broader cross-browser
  and hardware QA remains outstanding.

### P1-04 — Add fixture-based event exploration

- [ ] **NOT STARTED**
- **Prerequisites:** P1-03.
- **Done when:**
  - Clearly identified local fixtures support marker rendering, layer
    visibility, event selection, and an accessible event-list alternative.
  - Selection, filtering, and details remain consistent for zero, one, and
    many fixture events, including a usable mobile layout.
  - The custom picker remains replaceable inside `GlobeView`; application
    selection state is authoritative. Exact-overlap events remain explicitly
    disambiguatable and are never selected arbitrarily.
  - Automated tests cover isolated selection, far-side exclusion, drag
    suppression, exact-overlap chooser behavior, and synchronized selection
    between the globe and event interface.
  - Before proceeding beyond this first working globe-selection milestone, a
    physical-phone smoke test is performed and its device, browser, scenarios,
    results, and limitations are recorded. Desktop evidence alone is
    insufficient to pass this gate.

## Phase 2 — USGS earthquakes

### P2-01 — Verify the USGS integration contract

- [ ] **NOT STARTED**
- **Prerequisites:** P1-04.
- **Done when:**
  - Current official feed documentation, schema, access, CORS, licensing,
    attribution, quotas, caching, latency, and limitations are verified.
  - The provider approval record and implementation decision are documented
    before integration.

### P2-02 — Implement and test the USGS adapter

- [ ] **NOT STARTED**
- **Prerequisites:** P2-01.
- **Done when:**
  - Validated USGS records normalize to the shared event model with source
    identity, timestamps, units, and links preserved.
  - Missing or malformed values are not fabricated.
  - Deterministic fixtures cover parsing, validation, normalization, and
    relevant edge cases.

### P2-03 — Integrate earthquake presentation and resilience

- [ ] **NOT STARTED**
- **Prerequisites:** P2-02 and P1-04.
- **Done when:**
  - Earthquake markers, feed/details, attribution, refresh/freshness, cache,
    and provider error states use the adapter.
  - Provider failure does not crash unrelated UI, and stale data is labeled.
  - Relevant integration and user-flow tests pass independently of live USGS.

## Phase 3 — NASA EONET and weather

### P3-01 — Verify EONET and weather source requirements

- [ ] **NOT STARTED**
- **Prerequisites:** P2-03.
- **Done when:**
  - Current official terms, schemas, access, quotas, CORS, licensing,
    attribution, and caching are documented separately for each candidate.
  - Weather is not approved unless its terms support the intended use.

### P3-02 — Add natural-event and weather layers

- [ ] **NOT STARTED**
- **Prerequisites:** P3-01 and P2-03.
- **Done when:**
  - Approved providers use isolated adapters and validated normalized data.
  - Missing or complex geometry is handled honestly.
  - Weather observations, model-derived values, and forecasts are clearly
    distinguished with units and timestamps.
  - Providers can fail independently and use fixture-based tests.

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

### P7-01 — Complete accessibility, performance, and reliability review

- [ ] **NOT STARTED**
- **Prerequisites:** Product features intended for the first release are
  implemented.
- **Done when:**
  - The master specification's browser, device, keyboard, reduced-motion,
    offline, provider-failure, empty-data, and representative-volume checks
    are performed and issues are resolved or documented.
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
- **Prerequisites:** P7-01 and P7-02.
- **Done when:**
  - Mandatory first-public-release acceptance criteria in the master
    specification are checked against evidence.
  - Known limitations, provider terms, attribution, and deployment
    instructions are documented.
  - No unresolved critical security or data-integrity issue remains.
