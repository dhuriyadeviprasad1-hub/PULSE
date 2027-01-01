# Testing

Testing expectations are defined in
[Section 15 of the master specification](../PULSE_MASTER_SPEC.md#15-testing-and-quality-assurance).

## Status

Vitest runs in jsdom. React Testing Library exercises the rendered interface,
and jest-dom provides DOM assertions. Tests are deterministic and do not call
live providers.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run the test suite once with Vitest. |
| `npm run typecheck` | Run strict TypeScript checking. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Type-check and create the production bundle. |

## Existing test coverage

`src/app/App.test.tsx` covers the application shell and Earthquakes layer
asset/accessibility, zero/one/many fixture events, WebGL-unavailable list
behavior, synchronized selection, category/search filtering, result counts,
significant/newest ordering, long details text, and restoring view/filter
state when details close. Chooser coverage includes keyboard navigation,
Escape/outside/zoom dismissal, focus return, local search and selection.

`src/app/events/eventPresentation.test.ts` covers searches over location,
event IDs/aliases and source identity, category-aware significance sorting,
and newest-first ordering. The shared row and detail rendering are exercised
through the App tests.

`src/app/globe/picking.test.ts` covers isolated and far-side markers,
close/exact overlaps, empty space, configurable thresholds, drag and cancelled
gesture suppression, and pinch suppression.

`src/app/globe/GlobeRenderer.test.tsx` covers canvas-relative marker picking,
pointer-anchored overlap requests, unchanged circular category markers,
context-loss suppression and recovery, event-list availability during
context loss, and fresh projections after viewport/camera changes and
restoration. `src/app/globe/chooserPosition.test.ts` covers chooser placement
near the pick, flipping at edges, and clamping within bounds.

`src/app/data/usgs/usgsAdapter.test.ts` covers valid USGS normalization,
missing optional properties, malformed features, invalid GeoJSON, empty
FeatureCollections, HTTP/JSON/network failures, fresh-cache reuse, validator
headers, 304 revalidation, and 304-without-cache errors. Deterministic
fixtures live in `src/app/data/usgs/fixtures.ts`. A no-cache/max-age entry
must revalidate instead of bypassing the request.

`src/app/data/usgs/publicationPolicy.test.ts` covers fail-closed conditional/
missing rights, explicit approval path, provenance preservation, and
ineligible-record filtering.

`src/app/data/usgs/useUsgsEarthquakes.test.ts` covers initial loading,
rights-pending, empty feed, network failure, stale last-success behavior,
outdated-request suppression, and disposal abort.

`src/app/App.test.tsx` also covers rights-pending live state, failed live
request without fixture fallback, valid empty live feed, explicit approved
live presentation, category filtering, source link/details, and stale state.
The default live adapter regression test rerenders App with live integration
enabled and asserts adapter creation does not recur.

## Known gaps

- No live-provider end-to-end tests exist; live providers remain out of scope.
  P2-02 adapter tests use deterministic fixtures/mocks.
- Full suite verification on 2027-01-01: 53/53 passed.
- Existing GlobeRenderer lazy-loading test independently passed 3/3. Prior
  full-suite repeated runs passed 2/2 before the default-adapter fix; after
  the fix two full-suite attempts produced 51/52 because the existing
  lazy-loading test timed out, then the final full suite passed 53/53. Prior
  transient failures were
  environment/resource contention during lazy module startup, not a production
  regression.
- Targeted P2-03 App/policy/lifecycle tests passed 28/28.
- Owner desktop verification on 2027-01-01 confirmed live retrieval,
  rights-pending display, manual refresh/count updates, disabled live
  checkbox under default policy, fixture markers remaining visible, fixture
  marker selection, and fixture details.
- Current browser automation remained unavailable: navigation timed out and
  the page screenshot remained blank. The owner evidence above is the
  desktop verification record; broader cross-browser/hardware QA remains
  outstanding.
- The desktop manual browser/device matrix remains outstanding. The dedicated
  mobile phase will add physical-phone/mobile-browser testing, touch/picking/
  chooser reliability, mobile performance/memory, and phone WebGL recovery.
  P1-04 mobile verification is deferred; desktop browser testing and viewport
  emulation are not substitutes for final mobile readiness.
- Record the exact verification results in
  [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md).

Automated tests must continue to use deterministic fixtures and must not
depend on live public APIs. Follow the master specification's Definition of
Done for future work.
