# Development Status

This is the concise high-level status overview. Detailed implementation
state, verification evidence, limitations, and next steps are maintained in
[PROGRESS.md](./PROGRESS.md). Planned scope and acceptance criteria remain in
the [master specification](../PULSE_MASTER_SPEC.md). Use its status labels:
`NOT STARTED`, `IN PROGRESS`, `BLOCKED`, `IMPLEMENTED — NOT VERIFIED`,
`VERIFIED`, `DEFERRED`, and `REMOVED FROM SCOPE`.

## Overall status

**Phase 0: VERIFIED.** The initial React + TypeScript + Vite foundation and
its required checks have passed. P1-01 and P1-02 are verified research and
asset decisions. P1-03's bounded neutral globe and fallback implementation
is VERIFIED. P1-04 fixture-based event exploration is overall IMPLEMENTED —
NOT VERIFIED. Implementation is complete. Desktop verification is
**VERIFIED — OWNER ACCEPTED** on 2026-12-31. Mobile verification is deferred
to the dedicated mobile phase. Overall mobile/release readiness remains
incomplete. Desktop-first development is the owner-approved
strategy; mobile usability remains a final-release requirement.

## Phase tracker

| Area / phase | Status | Evidence or next step |
| --- | --- | --- |
| Initial repository documentation | VERIFIED | Existing documentation was updated to match the implementation. |
| React + TypeScript + Vite foundation | VERIFIED | Minimal application shell and required Phase 0 checks passed; see [PROGRESS.md](./PROGRESS.md) for evidence. |
| P1-01 globe technology and visual architecture | VERIFIED | Globe.GL with `react-globe.gl` is the approved library baseline; P1-04's particle markers and custom screen-space picker were separately authorized. |
| P1-02 Earth imagery and geographic assets | VERIFIED | Use a local procedural material for the first neutral globe; no external imagery, boundaries, tiles, or hosted services. |
| P1-03 globe and fallback implementation | VERIFIED | Automated and Chromium evidence passed; owner reports a physical Android test over local Wi-Fi using the Vite development server and that the globe works smoothly. Device model, browser, per-scenario results, and measurements were not reported. |
| P1-04 fixture-based event exploration | IMPLEMENTED — NOT VERIFIED | Implementation complete. Desktop verification: VERIFIED — OWNER ACCEPTED on 2026-12-31. Mobile verification deferred. Overall mobile/release readiness incomplete. |
| P2-01 USGS integration contract | VERIFIED | Official GeoJSON summary feed contract reviewed; `all_day.geojson` approved with conditions for MVP display. FDSN custom query deferred. |
| P2-02 USGS adapter | VERIFIED | Adapter parsing/normalization, typed errors, cache validators, deterministic fixtures, and 35-test suite passed. Live UI display remains P2-03. |
| P2-03 USGS desktop integration | VERIFIED — WITH PUBLICATION RESTRICTION | Desktop lifecycle/UI/policy integration verified. Owner confirmed live retrieval, rights-pending, refresh/count updates, disabled checkbox, fixture markers/selection/details. Public live display remains blocked. |
| P2-04 USGS contributor publication rights | DEFERRED | External evidence and source-specific approval required. Not a P3-01 prerequisite. |
| P3-01 EONET/weather source requirements | VERIFIED — RESEARCH/APPROVAL ONLY | EONET APPROVED WITH CONDITIONS for technical visualization. MET Norway global current/forecast plus NWS US-only supplemental weather APPROVED WITH CONDITIONS. Open-Meteo INSUFFICIENT EVIDENCE. Global severe-weather alerts remain unresolved. |
| GQ-01 Globe and UI Visual Quality | IN PROGRESS | Owner-approved supporting roadmap addition before P3-02 implementation. GQ-01A audit complete; no source correction required. GQ-01B Concept B prototype implemented — not verified; exact NASA September 2004 texture now local; owner visual review pending. GQ-01C requires explicit prototype approval. P3-02 remains deferred until GQ-01 acceptance. |
| GQ-01C invisible astronomical Sun lighting | IMPLEMENTED — NOT VERIFIED | UTC NOAA/Jean Meeus Sun-position module, fixed-time injection, one-minute production refresh, existing Three.js DirectionalLight integration, ambient night-side detail, context-restoration reapply and deterministic tests implemented. Cinematic refinement uses DirectionalLight 1.12 and AmbientLight 0.30; fixed-UTC desktop screenshots reviewed at daytime, nighttime and near-terminator. Owner visual review/acceptance pending. |
| GQ-01 atmospheric blue rim | IMPLEMENTED — NOT VERIFIED | Built-in Globe.GL atmosphere audited; tuning trial remained gray/white. Lightweight direct Three.js Fresnel ShaderMaterial rim added inside existing scene with 1.025 radius, BackSide, #3b82c4, opacity 0.35, power 2.6, depth testing disabled and no depth write. Actual 20:51Z browser output still gray/white. Owner visual acceptance pending. |
| GQ-01D event marker visual redesign | VERIFIED — OWNER ACCEPTED | Circular colour-coded HTML dots for all six categories, exact approved colours, selected larger dot/ring/halo, pointer-events-none visual layer, application-owned near/far visibility refresh, existing custom picking/selection behavior preserved. Full tests/typecheck/lint/build passed; owner visual acceptance complete. |
| GQ-02 High-Density Event Information Experience | VERIFIED — OWNER AUTHORIZED | Desktop event ledger, search/sorting, anchored overlap chooser, and event details verified at 1280×720 and 1440×900. Full suite 96/96; typecheck, lint and production build passed. Owner visual acceptance and broader/mobile QA remain outstanding. |
| GQ-03 Progressive Geographic Detail & City-Level Exploration | FUTURE — NOT STARTED | Supporting milestone after GQ-01. Documents smooth global-to-regional-to-city satellite exploration, coordinate-authoritative markers, progressive loading, licensing/performance research, and owner visual acceptance. Separate explicit owner authorization required before research/implementation. No provider or architecture selected. |
| P3-02 Add natural-event and weather layers | NOT STARTED — DEFERRED UNTIL GQ-01 ACCEPTANCE | MET Norway is the selected primary global weather provider. EONET remains conditionally approved with public live display/redistribution blocked. NWS is optional US-only supplemental/deferred. Open-Meteo excluded. Global severe-weather alerts excluded. |
| Remaining product features | NOT STARTED | Other live data providers, timeline, and later dashboard functionality remain incomplete. |

**Outstanding mobile issue:** The event overlap chooser appears briefly and
disappears automatically during touch interaction on mobile. Dedicated
investigation/correction is deferred to the later mobile reliability phase
unless the same issue also affects desktop. Existing desktop selection behavior
remains preserved. Mobile picking is not fully verified.

**Policy resolution:** The owner explicitly authorized updating the master
specification on 2026-12-31. The Desktop First. Mobile Later. policy now
takes precedence over conflicting mobile timing, milestone verification,
and physical-device testing requirements during desktop completion.
P1-04 remains overall `IMPLEMENTED — NOT VERIFIED`; mobile verification is
deferred, while desktop acceptance permits subsequent desktop milestones.

Phase 0 and P1-03 acceptance criteria are met. Broader cross-browser and
low-end-hardware QA remains outstanding. P1-04 desktop acceptance permits
P2-01 and subsequent desktop milestones to proceed. P1-04 overall remains
not verified because mobile verification and final release readiness remain
incomplete. Do not mark planned features complete because documentation or UI
alone exists.

P2-01 is VERIFIED as a research/approval task. P2-02 is VERIFIED as an
adapter-only implementation task. P2-03 is VERIFIED — WITH PUBLICATION
RESTRICTION: desktop integration/lifecycle, fail-closed rights enforcement,
owner-confirmed desktop behavior, and fixture behavior are verified. Live
public USGS display remains blocked by contributor-rights review.
P2-04 is a deferred rights follow-up and is not a P3-01 prerequisite.
P3-01 is VERIFIED as research/approval only. EONET's API is technically
suitable for global natural-event visualization but display/reuse rights,
third-party source rights, attribution/disclaimer, and conservative caching
remain conditions. MET Norway locationforecast is a viable zero-cost global
current/forecast candidate with conditions; NWS is US-only supplemental.
Open-Meteo remains insufficient evidence because its free API is
non-commercial-only and PULSE's commercial/non-commercial status is
unresolved. Global severe-weather alerts remain unresolved. P3-02 is not
started.
GQ-01 is an owner-approved supporting roadmap milestone, not a new numbered
phase. It is placed before P3-02 implementation and is IN PROGRESS.
GQ-01A is VERIFIED — AUDIT COMPLETE: current repository inspection found no
genuine application-to-renderer coupling problem requiring a code correction.
GQ-01B Concept B Cinematic Intelligence prototype is IMPLEMENTED — NOT
VERIFIED and ready for owner visual review. The exact owner-authorized NASA
September 2004 Blue Marble Next Generation topography/bathymetry JPEG now
replaces the procedural Natural Earth texture reference. The local file is
5400×2700, 2,402,871 bytes, SHA-256
`4c6723e79dc7c1bdb8c193cdf8f946b10b9407bc9fd1164cdf5e75d0aa79ad3b`.
Existing lighting, atmosphere, camera, markers and UI remain unchanged.
GQ-01C requires explicit owner prototype approval; GQ-01D improves event
markers; GQ-01E refines the desktop console design system; GQ-01F defines
acceptance. P3-02 implementation stays on hold until GQ-01 acceptance, with
explicit owner start authorization still required.

GQ-01D event marker visual redesign is VERIFIED — OWNER ACCEPTED. Existing
particle markers were replaced by CSS circular HTML dots using the existing
event coordinates and exact approved category colours. Selected events receive
a slightly larger dot, white ring and category halo. Custom screen-space
picking remains authoritative and unchanged. The built-in Globe.GL HTML
visibility modifier only updated DOM element visibility; the manual far-side
defect led to an application-owned scene-object visibility refresh that sets
CSS2DObject.visible and element.style.visibility on camera change, initial
ready, events change and context restoration. Full tests, typecheck, lint and
build passed. Owner visual acceptance is complete.

GQ-02 High-Density Event Information Experience is VERIFIED against its
implementation and desktop-check criteria. The compact event ledger,
category-aware search/sorting, anchored overlap chooser, and tiered details
are implemented with focused accessibility, selection, lifecycle and
provenance regressions. The 96-test full suite, typecheck, lint and production
build passed. Browser checks at 1280×720 and 1440×900 used live USGS records
alongside fixtures and exercised both sorting modes, detail/source links,
small and large overlaps, chooser-local search, long location text and
zero-result search. Owner visual acceptance remains pending; mobile and
broader cross-browser/hardware checks remain outstanding. PULSE_MASTER_SPEC
and publication policy were not changed.

GQ-03 is a future supporting milestone after GQ-01. It records the owner's
long-term vision for smooth global-to-regional-to-city satellite exploration,
recognizable city/neighbourhood geography, coordinate-authoritative event
markers, progressive loading, licensing/attribution research, performance,
fallbacks and owner visual acceptance. MapTiler, Mapbox and other suitable
alternatives are research candidates only. No provider, architecture,
dependency or implementation is selected. Separate explicit owner
authorization is required before GQ-03 research or implementation begins;
eventual implementation should follow GQ-01 owner acceptance. GQ-03 remains
future work and unauthorized; P3-02 remains NOT STARTED.

P3-02 scope is now documented: MET Norway is the primary global weather
provider; EONET may be implemented under a fail-closed publication boundary
but unrestricted public live display/redistribution remains blocked; NWS is
optional US-only supplemental/deferred; Open-Meteo is excluded; global
severe-weather alerts remain excluded. P3-02 implementation requires explicit
owner start authorization after GQ-01 acceptance.
