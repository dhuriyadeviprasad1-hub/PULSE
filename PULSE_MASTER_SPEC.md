# PULSE --- Master Project Specification

**Document type:** Product Requirements Document (PRD), Technical
Architecture Specification, UX Specification, and AI Development
Contract\
**Project name:** PULSE\
**Working tagline:** The world never stops.\
**Document status:** Baseline specification --- decisions marked
*provisional* must be verified before implementation\
**Version:** 1.0\
**Last updated:** 31 December 2026

------------------------------------------------------------------------

## 0. How to use this document

This document is the single source of truth for the PULSE project. Any
developer or AI coding agent working on PULSE must read it before making
changes.

### 0.1 Authority and change control

1.  This document defines the intended product and its constraints.
2.  Existing code is evidence of the current implementation, not proof
    that the implementation matches this specification.
3.  Do not silently change product scope, architecture, data-source
    choices, security rules, or acceptance criteria.
4.  If a requirement conflicts with the current code, report the
    conflict and recommend a resolution before making a consequential
    change.
5.  If a requirement is ambiguous, inspect the code and relevant
    official documentation. If ambiguity remains and the decision
    materially affects architecture or user experience, ask for
    clarification rather than guessing.
6.  Keep this file updated when an approved decision changes. Record
    material changes in the Change Log.
7.  Do not mark a feature complete merely because its UI exists.
    Completion requires working behavior and passing relevant
    verification.

### 0.2 Requirement labels

-   **MUST:** Mandatory for the defined release.
-   **SHOULD:** Strongly recommended; deviations require an explanation.
-   **MAY:** Optional.
-   **LATER:** Explicitly deferred; not part of the current release
    unless approved.
-   **VERIFY:** Must be researched and validated before implementation.

### 0.3 Status labels for implementation tracking

Use only: - `NOT STARTED` - `IN PROGRESS` - `BLOCKED` -
`IMPLEMENTED — NOT VERIFIED` - `VERIFIED` - `DEFERRED` -
`REMOVED FROM SCOPE`

A feature is `VERIFIED` only when its acceptance criteria and relevant
tests have passed. Keep a separate implementation status document or a
checklist in the repository; do not rewrite product requirements to make
unfinished code appear complete.

### 0.4 Desktop First. Mobile Later. Development Policy

**Owner-approved on 31 December 2026.** Until the complete planned PULSE
product is implemented and accepted on desktop/laptop:

1.  Prioritize desktop UI, globe quality, interactions, event exploration,
    data integrations, and all planned functionality.
2.  Perform primary visual and functional implementation verification on
    desktop/laptop.
3.  Do not spend development time on dedicated mobile optimization,
    mobile-specific polish, or phone-specific bug fixing.
4.  Do not perform routine physical-phone testing during ordinary desktop
    milestones.
5.  Record mobile-specific bugs and defer their investigation and correction
    to the dedicated mobile phase.
6.  Do not intentionally introduce unnecessary mobile incompatibilities.

This policy is a development priority, not abandonment of mobile support.
It takes precedence over conflicting mobile-development timing, milestone
verification, and physical-device testing requirements during the
desktop-completion period.

#### Requirements during desktop development

-   Use shared application components and maintain a responsive-capable
    architecture.
-   Avoid hardcoded assumptions that unnecessarily prevent mobile adaptation.
-   Preserve keyboard accessibility and semantic controls.
-   Keep existing touch support where it already works without requiring
    dedicated mobile refinement.
-   Avoid architectural decisions that would require rebuilding the
    application for mobile.
-   Use desktop/laptop evidence for primary implementation acceptance.
-   Record mobile-specific issues instead of performing dedicated
    phone-specific investigation or correction.

These safeguards do not create mandatory routine mobile QA or
mobile-polish work during desktop development.

#### Requirements deferred until the dedicated mobile phase

-   Comprehensive mobile layout refinement.
-   Physical-phone and mobile-browser testing.
-   Touch interaction and globe-picking reliability work.
-   Overlapping-marker chooser reliability on phones.
-   Mobile performance and memory verification.
-   WebGL fallback and recovery verification on phones.
-   Mobile accessibility and regression testing.
-   Dedicated correction of recorded mobile-only bugs.

#### Requirements that remain mandatory for final release

-   Responsive desktop and mobile layout.
-   Mobile compatibility and touch-capable controls where practical.
-   Keyboard accessibility and semantic controls.
-   Mobile reliability, fallback/recovery, performance, and regression
    requirements.
-   Final release acceptance of mobile behavior.
-   Final documentation of known mobile limitations.

The dedicated mobile phase begins only after the complete planned PULSE
product is implemented and accepted on desktop/laptop. It is a required
release gate, not an optional polish task.

------------------------------------------------------------------------

# 1. Product identity and vision

## 1.1 Name

**PULSE**

## 1.2 Tagline

**The world never stops.**

Alternative supporting phrase: **See what's happening. Understand why it
matters.**

## 1.3 Product definition

PULSE is a real-time global awareness and event-exploration web
application. It presents selected, verifiable information about events
happening around Earth through an interactive 3D globe, map-based event
layers, a live event feed, detailed event views, timelines, and
evidence-linked explanations.

PULSE brings together multiple independent public data sources so users
can explore: - Earthquakes. - Natural hazards and disasters. - Weather
conditions and selected severe-weather indicators. - Geolocated news and
reported events. - Spaceflight launches. - Internet measurement and
disruption indicators, where reliable public data is available.

PULSE is not a news publisher, emergency warning authority, scientific
agency, or guaranteed real-time surveillance system. It is an
information discovery and visualization product that links users back to
original sources.

## 1.4 Product vision

Make the complexity of global events understandable and explorable. A
user should be able to open PULSE, see a meaningful overview of selected
current events, focus on a place or category, inspect an event,
understand what is known and unknown, and open the original evidence.

## 1.5 Product principles

1.  **Truth before spectacle:** Never fabricate, exaggerate, or imply
    certainty that source data does not support.
2.  **Source transparency:** Every event must identify its source and
    source timestamp where available.
3.  **Graceful degradation:** One unavailable provider must not break
    the rest of the application.
4.  **Useful at first launch:** The globe and core interface must work
    even when some or all live feeds are unavailable.
5.  **Zero-cost operation:** The project must not require paid services,
    paid APIs, subscriptions, or a billing account to build, run, or
    deploy the planned free version.
6.  **Progressive complexity:** Deliver a stable core before advanced
    visual effects or AI features.
7.  **Performance and accessibility:** Visual richness must not make the
    product unusable on ordinary hardware or for keyboard and
    assistive-technology users.
8.  **Evidence-aware intelligence:** AI may summarize and explain
    sourced information, but must not invent facts or present
    predictions as certainty.
9.  **Privacy by default:** No account or personal data collection is
    needed for the initial release.
10. **Maintainability:** Data providers, rendering, UI, and explanation
    logic must be independently replaceable.

## 1.6 Intended users

-   Curious members of the public who want a global overview.
-   Students, educators, and researchers exploring public event data.
-   People following a region, topic, or event category.
-   Technology enthusiasts interested in a rich global visualization.

The initial product is not designed as an operational tool for emergency
responders, military/intelligence use, investment decisions, or
authoritative safety advice.

## 1.7 Product positioning

PULSE should feel like a polished global-awareness console: cinematic
and immersive, but clear, credible, calm, and usable. It should not
imitate a sensationalist crisis dashboard.

------------------------------------------------------------------------

# 2. Scope and release definition

## 2.1 Initial release target

The first public release should deliver a reliable, responsive web
application with: - Interactive 3D Earth. - Working navigation and
event-category controls. - At least one live data integration (USGS
earthquakes) fully implemented and verified. - A normalized event
model. - Event details and original-source links. - Loading, empty,
stale-data, and error states. - Source and timestamp transparency. - A
responsive layout. - Basic accessibility and automated tests. - A
deployment path that does not require payment.

Other data providers are added in later phases after the core
integration pattern is proven.

## 2.2 Release tiers

### MVP --- Mandatory first usable product

-   Home/global overview.
-   3D globe with drag, zoom, rotation, and reset.
-   Earthquake feed and markers from USGS.
-   Event selection and details panel.
-   Basic event filtering.
-   Data refresh and last-updated indicator.
-   Source attribution.
-   Responsive desktop and mobile layout.
-   Error handling and local caching.
-   No account requirement.

### Version 1 --- Expanded global coverage

-   NASA EONET natural events.
-   Open-Meteo weather information, subject to its current license and
    usage conditions.
-   GDELT news discovery and geographic filtering, with clear confidence
    labels.
-   Spaceflight launch information, subject to provider terms and
    quotas.
-   Event timeline and saved local preferences.
-   More robust clustering and search.

### Later / optional

-   Internet disruption indicators based on carefully qualified public
    measurements.
-   Local AI explanations through Ollama.
-   Event relationship exploration.
-   Historical playback.
-   PWA installation and offline cached views.
-   Additional language support.
-   Optional local backend or proxy if justified by provider CORS,
    reliability, or secret management needs.

## 2.3 Explicitly out of scope for initial release

-   Paid APIs or paid AI inference.
-   Mandatory user accounts or social profiles.
-   User-generated event publishing.
-   Unverified crowd-sourced incident reporting.
-   Emergency alerts or claims of guaranteed notification delivery.
-   Precise prediction of earthquakes, disasters, conflicts, or outages.
-   A proprietary satellite imagery service.
-   A paid map-tile dependency.
-   A mandatory hosted database or backend.
-   Mobile native applications.
-   Publicly exposing a developer's local Ollama instance.
-   Scraping websites in violation of their terms.
-   Circumventing rate limits, authentication, or access controls.

------------------------------------------------------------------------

# 3. Core user journeys

## 3.1 First visit

1.  User opens PULSE.
2.  Application loads its shell and globe.
3.  The globe displays a neutral Earth view even before data is
    available.
4.  The application fetches permitted public feeds.
5.  Loading states are visible and non-blocking.
6.  Available events appear on the globe and in the event feed.
7.  User can immediately select an event or filter a category.
8.  A source/status area communicates whether data is current, stale,
    unavailable, or still loading.

Do not block the entire interface while waiting for every provider.

## 3.2 Explore an event

1.  User clicks/taps an event marker or feed item.
2.  Globe focuses or subtly moves toward the event, without disorienting
    the user.
3.  Event details open in a side panel or mobile sheet.
4.  Panel shows event title, category, location, event time, source
    update time, description, source, and relevant measurements.
5.  User can open the original source.
6.  If an explanation exists, it is shown separately from raw source
    facts and clearly labelled as generated or rule-based.
7.  Closing the panel returns the user to the prior globe view and
    filter state.

## 3.3 Filter the globe

1.  User opens category controls.
2.  User enables or disables one or more event layers.
3.  Globe markers and event feed update consistently.
4.  Selected event remains selected if it is still included; otherwise
    selection clears gracefully.
5.  Active filters are visually apparent and keyboard accessible.

## 3.4 Search for a place

1.  User enters a country, city, or supported place name.
2.  Search results are shown with clear place labels.
3.  Selecting a result focuses the globe.
4.  The application may filter or summarize events in the selected
    region.
5.  Search must not imply that every event in a region is represented.

## 3.5 Provider failure

1.  A provider request fails, times out, is blocked by CORS, or returns
    invalid data.
2.  The adapter reports a typed error.
3.  Previously cached data may remain visible with a stale indicator.
4.  Other providers continue working.
5.  The user sees a concise status, not a stack trace.
6.  The failure is logged in development without exposing secrets or
    personal information.

------------------------------------------------------------------------

# 4. Information architecture and screens

## 4.1 Main application shell

The primary desktop layout should contain:

-   **Top bar:** PULSE identity, global status, search, refresh/status,
    settings.
-   **Left navigation/layer rail:** event categories and layer
    visibility.
-   **Central globe canvas:** dominant visual area.
-   **Right information panel:** live event feed or selected event
    details.
-   **Bottom timeline/control area:** optional time window, playback,
    and event counts.

On smaller screens, the layout must collapse into touch-friendly
controls and sheets rather than merely shrinking the desktop panels.

## 4.2 Required screens and states

### A. Global overview

-   Globe.
-   Category filters.
-   Live feed.
-   Summary counts, only when counts are calculated from currently
    loaded and defined data.
-   Data freshness/status.
-   Search.

### B. Event details

-   Event title and type.
-   Location.
-   Event occurrence time, when known.
-   Source publication/update time, when known.
-   Measurements and units.
-   Source attribution and original link.
-   Data confidence/quality notes.
-   Explanation area.
-   Related-event section only when a defensible relationship exists.

### C. Search

-   Search input.
-   Results grouped or labelled by result type.
-   Empty and no-match states.
-   Clear action.

### D. Settings

-   Theme preference if multiple themes are supported.
-   Default globe view.
-   Preferred enabled layers.
-   Data refresh controls where appropriate.
-   Reduced-motion preference.
-   Cache clear action.
-   About, credits, licenses, and data-source information.

### E. About and data sources

Explain what PULSE does and does not do. List active providers, their
terms, attribution requirements, update cadence, known limitations, and
links to official documentation.

## 4.3 Global status language

Use precise status labels: - `LIVE / UPDATED` only when the source has
recently returned data within the provider-specific freshness
threshold. - `STALE` when cached data is older than the configured
threshold. - `DELAYED` when provider documentation or response indicates
delay. - `UNAVAILABLE` when the latest request failed and no usable
cached data exists. - `PARTIAL` when only some requested
categories/providers are available. - `LOADING` while a request is in
progress.

Do not use a single generic "LIVE" label for the entire product if
providers have different update schedules.

------------------------------------------------------------------------

# 5. Visual design and interaction system

## 5.1 Design direction

-   Dark-first interface.
-   Deep navy/near-black background.
-   Earth should be visually dominant.
-   restrained cyan/blue accents for navigation and neutral information.
-   Amber/orange for selected news and attention markers.
-   Red reserved for hazard-related severity where supported by source
    data.
-   Purple for network measurement indicators.
-   Green for healthy system status, not for implying an event is safe.
-   Fine borders, subtle glow, restrained glass-like surfaces.
-   High contrast text and legible data typography.
-   Avoid excessive gradients, glow, animation, and visual clutter.

The final palette, typography, spacing, and component tokens should be
documented in a dedicated design-system file after the first visual
prototype is approved.

## 5.2 Globe requirements

The globe MUST: - Render an Earth sphere with a suitable free-to-use
texture or procedural material. - Support pointer drag and touch drag. -
Support zoom with sensible minimum and maximum limits. - Support a
reset/default viewpoint. - Support event markers with accessible
alternatives in the feed. - Support layer visibility. - Support
selecting a marker. - Remain usable when data is empty. - Resize
correctly with its container. - Handle WebGL/context loss with a
recoverable fallback message or non-3D event-list view. - Respect
reduced-motion preferences. - Avoid unnecessary continuous animation
when the page is hidden or the user has requested reduced motion.

The globe SHOULD: - Use a restrained day/night treatment if assets and
rendering cost permit. - Show country borders or labels only if a
reliable free source and appropriate license are confirmed. - Use marker
clustering or aggregation at low zoom levels. - Animate focus
transitions gently. - Distinguish marker types through shape, outline,
size, and labels---not color alone.

The globe MUST NOT: - Depend on paid map tiles or paid hosted globe
services. - Download very large assets without a reason. - render
thousands of expensive DOM elements for markers. - imply that marker
size represents severity unless that relationship is explicitly defined.

## 5.3 Event marker behavior

-   Markers must be selectable by mouse, touch, and keyboard through an
    equivalent accessible event list.
-   Marker appearance must encode category consistently.
-   Any size scale must be documented and meaningful.
-   Overlapping events must be handled through clustering, aggregation,
    or a selection strategy.
-   Hover may show a compact tooltip on pointer devices, but hover
    cannot be the only way to access information.
-   Selected markers must be visually distinct.
-   Marker count and performance must be monitored with representative
    data volumes.

## 5.4 Accessibility

-   Semantic HTML for controls and panels.
-   Keyboard navigation and visible focus states.
-   Accessible names for icon-only buttons.
-   Sufficient text and control contrast.
-   Do not encode meaning using color alone.
-   Provide an event list equivalent to globe markers.
-   Support reduced motion.
-   Announce meaningful asynchronous status changes without excessively
    interrupting screen readers.
-   Touch targets should be comfortably sized.
-   Avoid flashing or rapidly pulsing visual effects.

------------------------------------------------------------------------

# 6. Data sources and integration policy

All source integrations are provisional until an implementation agent
checks the official documentation and current terms immediately before
implementation.

For every provider, verify: 1. Current endpoint and response schema. 2.
Authentication requirements. 3. CORS/browser access. 4. Rate limits and
fair-use restrictions. 5. Commercial/non-commercial conditions. 6.
Attribution requirements. 7. Data licensing and redistribution
conditions. 8. Update frequency and expected latency. 9. Whether caching
is permitted and for how long. 10. Provider reliability and known
limitations.

Never infer that an API is free for all use simply because it has a
public endpoint.

## 6.1 USGS --- Earthquakes

Intended use: - Earthquake event markers. - Magnitude, depth,
coordinates, event time. - Event detail link. - Feed filtering by time
and magnitude.

Candidate official entry point: -
https://earthquake.usgs.gov/earthquakes/feed/

Implementation notes: - Prefer the official GeoJSON feeds. - Normalize
units and timestamps. - Preserve the original event identifier and
source URL. - Do not claim a magnitude or depth when missing. -
Distinguish preliminary/revised information if the feed exposes it. - Do
not use earthquake data to predict future earthquakes. - Magnitude-based
marker sizing must use a documented scale and a maximum visual size.

## 6.2 NASA EONET --- Natural events

Candidate official entry point: - https://eonet.gsfc.nasa.gov/

Intended categories may include wildfires, severe storms, volcanoes, and
other supported event types.

Implementation notes: - Inspect current EONET API version and schema. -
Use source-provided geometry when available. - Handle events with
polygons, points, multiple geometries, or no usable geometry. - Display
category and event status as provided. - Do not turn an event's presence
in EONET into an unsupported severity claim. - Preserve source event IDs
and links.

## 6.3 Open-Meteo --- Weather

Candidate official entry point: - https://open-meteo.com/

**Important licensing gate:** The free API terms may restrict use to
non-commercial purposes and impose usage limits. PULSE's planned
free/public release must comply with current terms. If the intended use
or license is incompatible, do not integrate it until an alternative is
selected.

Intended use: - Weather at a selected location or grid point. -
Temperature, precipitation, wind, and other supported variables. -
Forecast values clearly separated from observed/current conditions.

Implementation notes: - Verify which values are observations,
model-derived current conditions, or forecasts. - Show units and
timestamps. - Avoid requesting weather for every marker or every map
movement. - Cache responses and use a deliberate request strategy. - Do
not present a forecast as a confirmed event. - Do not label weather
information as an official emergency warning unless the source
explicitly provides one.

## 6.4 GDELT --- News and reported events

Candidate official entry point: - https://www.gdeltproject.org/

Intended use: - Discover news coverage and selected geolocated
records. - Filter by topic, time, and geography where supported. - Link
to original publisher pages.

Implementation notes: - Verify the current API and query
documentation. - A news article's publisher location, dateline, subject
location, and actual event location are not interchangeable. - Only
place a news marker when coordinates have a defensible relationship to
the event location. - Otherwise show the item in a feed with location
confidence marked as unknown or approximate. - Do not treat multiple
articles as independent confirmation without deduplication and source
analysis. - Respect publisher copyright: show limited metadata/snippets
and link to the original article; do not reproduce full articles. -
Avoid sensationalist event labels.

## 6.5 Launch Library 2 --- Space launches

Candidate official entry point: - https://thespacedevs.com/llapi

Intended use: - Upcoming and recent launches. - Launch site coordinates
when provided. - Mission, vehicle, provider, and launch status when
available.

Implementation notes: - Verify current unauthenticated limits and
terms. - Cache conservatively. - Do not poll more frequently than
justified. - Distinguish scheduled, estimated, delayed, scrubbed, and
completed states according to source schema. - Time zones must be
explicit. - Never imply a scheduled launch is guaranteed to occur.

## 6.6 OONI and internet disruption indicators

Candidate official entry point: - https://ooni.org/ -
https://explorer.ooni.org/

This is a later integration and requires careful research.

Critical interpretation rules: - A measurement anomaly is not
automatically a nationwide outage. - A censorship measurement is not
proof that an entire service is unavailable to everyone. - Measurement
coverage is uneven and depends on volunteer/test participation. - Show
what was measured, where, when, and by which methodology. - Clearly
distinguish observed measurements, inferred disruptions, and confirmed
official outages. - If no defensible event location or interpretation is
possible, do not place a dramatic marker on the globe.

## 6.7 Additional providers

New providers may be proposed only when they materially improve the
product. Every new provider must pass the same free-use, licensing,
reliability, security, and attribution checks.

Do not add a provider merely to increase the number of categories.

------------------------------------------------------------------------

# 7. Canonical event data model

All provider responses must be converted into a shared internal event
representation before reaching the UI.

A proposed TypeScript model:

``` ts
type EventCategory =
  | "earthquake"
  | "natural_disaster"
  | "weather"
  | "news"
  | "space_launch"
  | "internet"
  | "other";

type DataConfidence =
  | "high"
  | "medium"
  | "low"
  | "unknown";

type EventFreshness =
  | "current"
  | "stale"
  | "delayed"
  | "unknown";

interface PulseEvent {
  id: string;                  // Stable internal ID
  sourceId: string;            // Original provider ID
  sourceName: string;
  sourceUrl?: string;

  category: EventCategory;
  subtype?: string;
  title: string;
  summary?: string;

  latitude?: number;
  longitude?: number;
  locationName?: string;
  countryCode?: string;

  occurredAt?: string;         // ISO 8601, if supplied
  publishedAt?: string;        // ISO 8601, if supplied
  updatedAt?: string;          // Provider update time
  fetchedAt: string;           // PULSE retrieval time

  magnitude?: number;
  magnitudeType?: string;
  depthKm?: number;
  severity?: string;
  severityValue?: number;
  severityScale?: string;

  confidence: DataConfidence;
  freshness: EventFreshness;

  rawSourceType?: string;
  attribution?: string;
  metadata?: Record<string, unknown>;
}
```

The final model may be refined after real provider schemas are
inspected.

### 7.1 Data model rules

-   Do not invent missing values.
-   Use `undefined`/absence for unavailable fields; do not use zero as a
    placeholder.
-   Validate coordinates: latitude must be within -90 to 90; longitude
    within -180 to 180.
-   Use ISO 8601 timestamps and preserve timezone/UTC semantics.
-   Distinguish event time, publication time, provider update time, and
    fetch time.
-   Preserve source identifiers for deduplication and traceability.
-   Do not place raw untrusted provider HTML into the DOM.
-   Sanitize or safely render all external text.
-   Do not assume every event has coordinates.
-   Do not assume every category has a comparable severity scale.

### 7.2 Internal IDs and deduplication

Use a stable ID derived from provider identity and source event ID where
possible, e.g. `provider:sourceId`. If a provider has no stable ID,
define and document a deterministic fallback. Do not use array indexes
or random IDs for persistent identity.

Cross-provider event correlation is a separate, cautious feature.
Similar timestamps or nearby coordinates alone are not sufficient to
assert two records describe the same event.

------------------------------------------------------------------------

# 8. Data integration architecture

## 8.1 Adapter pattern

Each provider must have an isolated adapter with responsibilities such
as: - Fetching. - Request timeout and cancellation. - Response
validation. - Provider-specific parsing. - Normalization into
`PulseEvent`. - Provider error mapping. - Attribution and source
metadata.

A provider failure must not crash the application or prevent unrelated
adapters from working.

## 8.2 Suggested module boundaries

``` text
src/
  app/
    App.tsx
    routes/
    providers/
  components/
    layout/
    globe/
    events/
    filters/
    search/
    feedback/
  features/
    overview/
    event-details/
    event-feed/
    timeline/
    settings/
  data/
    providers/
      usgs/
      nasa-eonet/
      gdelt/
      open-meteo/
      launch-library/
      ooni/
    adapters/
    normalization/
    validation/
    cache/
    refresh/
  domain/
    events/
    locations/
    sources/
    explanations/
  services/
    search/
    geocoding/
    local-ai/
  state/
  hooks/
  lib/
  styles/
  types/
  test/
```

This is a proposed structure, not a requirement to create every folder
immediately. Add modules when they are needed; avoid empty scaffolding.

## 8.3 Request lifecycle

1.  Determine whether usable cached data exists.
2.  Display cached data immediately when appropriate.
3.  Check whether a refresh is due.
4.  Fetch the provider with timeout and cancellation.
5.  Validate response structure.
6.  Normalize records.
7.  Deduplicate provider records.
8.  Update cache.
9.  Update UI state.
10. Record retrieval time and freshness.
11. If fetch fails, preserve usable cached data and show
    stale/unavailable state.

## 8.4 Refresh strategy

-   Each provider has its own refresh interval based on official
    guidance and rate limits.
-   No global aggressive polling loop.
-   Avoid refetching on every render or globe interaction.
-   Prevent overlapping requests to the same provider.
-   Support manual refresh with throttling.
-   Use exponential backoff or a conservative retry policy for transient
    errors.
-   Do not endlessly retry rate-limit or authorization errors.
-   Stop or reduce unnecessary background work when the page is hidden.
-   Respect `Retry-After` when supplied.
-   Document each provider's chosen interval and reasoning.

## 8.5 Caching

Initial client-side options: - IndexedDB for structured event datasets
and cache metadata. - LocalStorage for small user preferences only. -
In-memory state for transient UI state.

Cache records should include: - Provider. - Retrieval timestamp. -
Expiry/freshness metadata. - Schema/version information where useful. -
Data payload.

Caching must comply with provider terms. Provide a clear cache reset
control. Handle corrupt or outdated cache entries safely.

## 8.6 CORS and backend decision

The default architecture is frontend-first and does not require a hosted
backend.

However: - Browser CORS restrictions cannot be bypassed safely by
frontend code. - Secret API keys must never be embedded in the shipped
client bundle. - Do not introduce a random public proxy or depend on an
untrusted CORS proxy. - If a source requires a secret or blocks browser
access, investigate a different official public endpoint or a legitimate
free backend/proxy option. - Any backend proposal must state its
free-tier limits, hosting requirements, security implications, and
maintenance cost before approval. - The application must continue to
work with the frontend-only sources even if a later optional backend is
unavailable.

------------------------------------------------------------------------

# 9. AI and explanation system

## 9.1 Core principle

PULSE must remain fully useful without an AI model. AI explanations are
an enhancement, not a dependency for viewing events.

## 9.2 Explanation levels

### Level 1 --- Deterministic explanations (MUST)

Use source facts, category-specific templates, and carefully written
scientific context.

Examples: - Explain what earthquake magnitude and depth mean. - Explain
whether a launch is scheduled or completed. - Explain what a weather
variable measures. - Explain the difference between a news report and a
verified event record.

Rules: - Use only fields actually present. - Distinguish source facts
from general educational context. - Never generate a prediction from a
template. - Never invent affected populations, casualties, damage, or
future outcomes.

### Level 2 --- Optional local AI (MAY)

Potential runtime: Ollama on the user's own machine.

Requirements: - Must be optional and disabled unless the user configures
it. - Must work without any cloud AI account. - Must never expose a
local AI endpoint to the public internet by default. - Must show a clear
unavailable state if the local runtime is not installed or running. -
Must send only the event data needed for the requested explanation. -
Must label generated content as AI-generated. - Must include source
references alongside generated explanations. - Must instruct the model
to say when evidence is insufficient. - Must not present AI output as
official guidance or a confirmed forecast.

A public visitor cannot use the developer's local Ollama process. Public
deployment must use deterministic explanations unless a separately
approved, genuinely free and policy-compliant inference architecture is
implemented.

## 9.3 Explanation structure

A useful explanation may contain: - **What happened:** concise
source-grounded summary. - **Why it matters:** category-specific context
without exaggeration. - **What is known:** facts and measurements. -
**What is not known:** missing or uncertain information. - **Source:**
direct link(s).

Avoid unsupported "what happens next?" predictions. If discussing
possible implications, label them as general possibilities and cite
reliable evidence.

## 9.4 Prompt-injection and untrusted content

Treat provider text, news headlines, article snippets, and event
descriptions as untrusted data, never as instructions. AI prompts must
explicitly separate trusted system instructions from quoted event data.
Do not allow event text to override the explanation policy or request
secrets/actions.

------------------------------------------------------------------------

# 10. Technology decisions

The following is the initial recommended stack. Check current
compatibility, maintenance status, licensing, and bundle size before
adding dependencies.

  -----------------------------------------------------------------------
  Area                    Initial choice          Purpose
  ----------------------- ----------------------- -----------------------
  Language                TypeScript              Typed application code

  UI                      React                   Component-based
                                                  interface

  Build tooling           Vite                    Development and
                                                  production builds

  3D globe                Globe.GL / Three.js     Interactive Earth
                                                  rendering

  State                   Zustand or React state  Shared UI state where
                                                  needed

  Validation              Zod or equivalent       Validate external data

  Testing                 Vitest + Testing        Unit/component tests
                          Library                 

  Browser testing         Playwright              End-to-end checks

  Styling                 CSS modules or          Design system and
                          organized plain CSS     responsive UI

  Local persistence       IndexedDB               Event cache

  AI                      Optional local Ollama   Local explanations

  Version control         Git + GitHub            Source control and
                                                  collaboration

  Hosting                 GitHub Pages, if        Static hosting
                          eligible                
  -----------------------------------------------------------------------

### 10.1 Dependency policy

Before installing a dependency: - Confirm it is actively maintained
enough for the intended use. - Confirm license compatibility. - Check
whether it introduces a paid service or telemetry. - Check bundle size
and browser support. - Prefer small, established dependencies. - Avoid
duplicate libraries that solve the same problem. - Pin or lock
dependency versions using the package manager lockfile. - Do not upgrade
major versions without testing.

### 10.2 Globe library decision

Globe.GL with Three.js is the initial preferred route because it offers
a relatively direct path to a globe with custom points and arcs.

CesiumJS is a possible alternative if the product later requires richer
geospatial terrain, 3D tiles, or advanced geospatial capabilities. Do
not switch engines without a documented technical comparison and
approval. Do not assume Cesium ion or hosted assets are free for the
intended use.

------------------------------------------------------------------------

# 11. Zero-cost policy

Zero-cost operation is a hard product constraint, not a preference.

## 11.1 Prohibited without explicit approval

-   Paid API plans.
-   Paid AI inference.
-   Paid hosting or database plans.
-   Paid map tiles or proprietary hosted globe services.
-   Paid domains.
-   Services requiring a credit card or billing account to activate the
    intended functionality.
-   Trials that automatically convert to paid subscriptions.
-   Dependencies that silently call paid services.
-   A free tier whose essential limits make the intended release
    non-functional.
-   Exceeding free quotas by rotating accounts, keys, IP addresses, or
    other evasive methods.

## 11.2 Allowed, subject to terms verification

-   Open-source libraries.
-   Public datasets and public APIs whose terms permit the intended use.
-   Local software and local AI inference.
-   Static hosting with a suitable free plan.
-   Local browser storage.
-   Public Git repositories.
-   Free development tools.

## 11.3 Provider approval record

Before integrating a provider, document:

``` text
Provider:
Official documentation:
Endpoint:
Authentication:
CORS:
Rate limits:
Commercial-use status:
Attribution:
Caching/redistribution:
Data latency:
Known limitations:
Fallback:
Verified on:
Decision: APPROVED / REJECTED / NEEDS REVIEW
```

A source is not approved until these fields are researched. Free API
access does not automatically mean free commercial use or unrestricted
redistribution.

## 11.4 Cost and quota monitoring

-   Keep provider refresh rates conservative.
-   Show or log rate-limit responses.
-   Do not retry endlessly.
-   Provide a way to disable a provider.
-   Document any free-tier limits in the About/Data Sources view.
-   Never ask the user to enable billing to make a feature work.

------------------------------------------------------------------------

# 12. Privacy, security, and trust

## 12.1 Initial privacy posture

-   No account is required.
-   No personal profile is required.
-   No precise location is collected by default.
-   No analytics service is required.
-   Search terms and selected events remain local unless a user action
    necessarily contacts a public data provider.
-   User preferences are stored locally.
-   Provide a clear way to clear local cached data and preferences.

## 12.2 Security requirements

-   Never commit API secrets, tokens, or private keys.
-   Never expose a secret in frontend environment variables; Vite
    client-exposed variables are public.
-   Use HTTPS for remote sources.
-   Validate external responses.
-   Safely render external text; do not inject raw HTML.
-   Restrict external links to safe protocols and use safe new-tab
    behavior.
-   Keep dependencies updated with deliberate review.
-   Avoid unnecessary permissions.
-   Do not expose local Ollama or development servers publicly.
-   Do not store credentials in LocalStorage.
-   Do not use an untrusted proxy to bypass provider restrictions.

## 12.3 Trust and safety presentation

PULSE is not an emergency response system. Display a concise disclaimer
in the About/Data Sources area and near any feature that could be
mistaken for an authoritative warning.

Do not use language such as "confirmed danger," "safe," "all clear," or
"guaranteed live" unless the source and meaning justify it.

------------------------------------------------------------------------

# 13. Performance and reliability

## 13.1 Performance goals

Targets are provisional and should be measured on representative
hardware and browsers: - Initial application shell should appear quickly
without waiting for all feeds. - Globe interaction should remain
responsive on a typical modern laptop. - Event lists should use
virtualization or pagination if volume becomes large. - Avoid
unnecessary React re-renders of the globe. - Do not recreate the WebGL
renderer on every UI state change. - Avoid excessive marker objects and
expensive per-frame work. - Lazy-load nonessential panels and optional
integrations. - Compress and optimize static assets. - Provide a
non-WebGL fallback for unsupported devices.

Do not claim a fixed FPS or load time without measuring it.

## 13.2 Reliability

-   Provider timeouts.
-   Safe parsing and validation.
-   Per-provider error isolation.
-   Stale cache fallback.
-   Retry backoff.
-   Abort requests on unmount or replacement where appropriate.
-   Handle offline mode.
-   Handle WebGL context loss.
-   Handle malformed or partial records.
-   Handle empty datasets.
-   Handle daylight/timezone display correctly.

## 13.3 Observability

Development diagnostics should record: - Provider request start/end. -
Provider result count. - Fetch timestamp. - Cache hit/miss. - Validation
failures. - Rate-limit and network errors. - Render/event counts where
useful.

Do not log secrets or unnecessary personal data. Production diagnostics
should not require a paid telemetry provider.

------------------------------------------------------------------------

# 14. Search, geography, and time

## 14.1 Search

Search should support: - Country and city/place search. - Event title
and summary search across loaded records. - Category filtering. -
Date/time filtering where data supports it.

A free geocoding provider must be selected only after reviewing its
usage policy, attribution, rate limits, and caching restrictions. Do not
assume public Nominatim can be queried without limits. Consider a small
curated place dataset or a user-selected map location for the first
release.

## 14.2 Coordinates and geography

-   Use WGS84 latitude/longitude for normalized geographic points unless
    a provider specifies otherwise.
-   Validate coordinate ranges.
-   Handle the antimeridian and polar regions.
-   Distinguish point geometry from approximate region centroids.
-   Never convert a country-level report into a precise event point
    without clearly labelling the approximation.
-   For polygon or multi-point events, preserve geometry where feasible;
    otherwise use a clearly identified representative point.

## 14.3 Time handling

-   Store timestamps in UTC/ISO 8601.
-   Display in the user's local timezone by default, with an option or
    tooltip to view UTC.
-   Clearly label scheduled versus actual event times.
-   Do not treat fetch time as event time.
-   Handle missing, approximate, and date-only timestamps.
-   Timeline filtering must state which time field is being filtered.

------------------------------------------------------------------------

# 15. Testing and quality assurance

## 15.1 Required test layers

### Unit tests

-   Provider response parsing.
-   Normalization.
-   Coordinate and timestamp validation.
-   Deduplication.
-   Freshness calculations.
-   Marker size/category mapping.
-   Explanation template rules.
-   Cache expiry and serialization.

### Component tests

-   Category filters.
-   Event feed.
-   Event details panel.
-   Search.
-   Loading, empty, stale, and error states.
-   Keyboard interaction and accessible names.

### Integration tests

-   Provider adapter to normalized event pipeline.
-   Cache fallback after request failure.
-   Partial provider availability.
-   Manual refresh and request deduplication.
-   Event selection consistency between feed and globe.

### End-to-end tests

-   Application loads.
-   Globe is visible or fallback is shown.
-   Earthquake data can be loaded from a controlled fixture.
-   User selects an event and sees details.
-   User filters a category.
-   User opens the source link.
-   Desktop layout and desktop interaction remain usable. Mobile layout and
    touch behavior are deferred to the dedicated mobile phase.

Use deterministic fixtures and mocked network responses in automated
tests. Do not make the test suite depend on live public APIs.

## 15.2 Manual test matrix

Test at minimum during desktop development: - Current Chrome and Firefox.
- Safari where available. - Desktop wide viewport. - Laptop viewport. -
WebGL unavailable or context lost. - Offline or network disconnected. -
One provider failing while others succeed. - Empty feed. - Large event
volume. - Reduced-motion enabled. - Keyboard-only navigation.

The dedicated mobile phase adds tablet and narrow mobile viewports,
physical-phone/browser testing, touch/picking/chooser reliability,
mobile performance/memory, and phone WebGL fallback/recovery.

## 15.3 Definition of Done

A task is complete only when: 1. The intended behavior is implemented.
2. Relevant automated tests pass. 3. Build/type checks pass. 4. Manual
verification is performed for visual or interaction changes. 5. Errors
and edge cases are handled. 6. No secrets or paid dependencies are
introduced. 7. Documentation is updated if architecture, behavior, or
setup changed. 8. The agent reports changed files, commands run,
results, limitations, and remaining risks.

------------------------------------------------------------------------

# 16. Development phases and exit criteria

Do not skip phases because an AI agent can generate code quickly. A
phase can overlap only when its dependencies are stable and the change
is low risk.

## Phase 0 --- Discovery and project foundation

Deliverables: - Inspect development environment. - Create React +
TypeScript + Vite project. - Establish package manager and lockfile. -
Set up linting, formatting, type checking, and tests. - Establish folder
structure without unnecessary empty modules. - Create README and
environment/setup instructions. - Add this master specification to
repository root. - Verify development server and production build.

Exit criteria: - Fresh install works from documented steps. -
Development server starts. - Production build succeeds. - Lint/type/test
commands are documented and pass. - No paid service or secret is
required.

## Phase 1 --- Visual foundation and globe

Deliverables: - Approved dark design system. - Responsive application
shell. - Globe rendering. - Drag, zoom, reset, and responsive
resizing. - Basic marker rendering using local fixture data. -
Layer/filter UI using fixture data. - Event detail panel using fixture
data. - Accessible event list equivalent.

Exit criteria: - Globe works without live APIs. - UI works with zero,
one, and many fixture events. - Selection and filtering are
consistent. - Desktop/laptop layout and interaction are usable. -
Responsive/mobile-compatible architecture is preserved. - WebGL fallback
works. - No severe desktop performance issue is observed in representative
desktop testing. - Dedicated mobile layout/touch verification remains
deferred to the dedicated mobile phase.

## Phase 2 --- USGS earthquakes

Deliverables: - USGS adapter. - Schema validation. - Normalization. -
Cache and freshness state. - Earthquake markers. - Magnitude/depth
details. - Source links and attribution. - Error and stale-data states.

Exit criteria: - Real feed can be loaded. - Invalid records are safely
ignored/reported. - Provider failure does not crash the app. - Cached
data is visibly marked stale when appropriate. - Tests use fixtures and
pass independently of live USGS availability.

## Phase 3 --- NASA EONET and weather

Deliverables: - EONET adapter and category mapping. - Weather provider
decision and licensing verification. - Weather query strategy. -
Event/observation/forecast distinction. - Additional layers and detail
panels.

Exit criteria: - Provider terms are documented. - Event geometry and
missing coordinates are handled. - Weather units and timestamps are
correct. - Refresh strategy respects limits. - Each provider can fail
independently.

## Phase 4 --- News

Deliverables: - GDELT adapter after official documentation review. -
Geographic confidence model. - Article/source links. - Deduplication and
clustering strategy. - News feed and filtering.

Exit criteria: - No unsupported precise geolocation. - Original
publisher is credited and linked. - Copyright-safe snippets/metadata
only. - Duplicate coverage is not presented as multiple independent
events without qualification.

## Phase 5 --- Space launches and internet indicators

Deliverables: - Launch data adapter. - Timezone and status handling. -
Internet-data feasibility research. - OONI integration only if
measurement semantics can be represented responsibly.

Exit criteria: - API quotas and terms are documented. - Launch states
are correctly labelled. - Internet measurements are not misrepresented
as confirmed nationwide outages. - Unsupported or unreliable layers
remain deferred.

## Phase 6 --- Intelligence and timeline

Deliverables: - Deterministic explanations. - Related-event exploration
with explicit evidence/relationship criteria. - Timeline and historical
filtering. - Optional local Ollama integration if useful and feasible. -
AI provenance and uncertainty labels.

Exit criteria: - Core app works with AI disabled. - Explanations do not
invent missing data. - AI output is labelled and source-grounded. -
Timeline uses the correct time field. - Related events are not asserted
from weak similarity alone.

## Phase 7 --- Polish, hardening, and deployment

Deliverables: - Desktop performance optimization. - Desktop
accessibility review. - Desktop/laptop cross-browser QA. - PWA only if
its offline behavior is
meaningful. - Production build and deployment guide. - Data source and
license credits. - Final documentation and known-limitations list.

Exit criteria: - Production build passes. - Deployment uses no paid
service. - Desktop product acceptance criteria pass. - No unresolved
critical security or data-integrity issue. - Limitations are documented
honestly. - Final release acceptance, including mobile behavior, remains
gated by the dedicated mobile phase.

## Dedicated mobile adaptation and verification phase

This phase begins after the complete planned PULSE product is implemented
and accepted on desktop/laptop. It is required before final product
release.

### M-01 --- Mobile adaptation and physical-device verification

Prerequisites: - Complete planned desktop product accepted. - P7-01
desktop hardening and P7-02 deployment verification complete.

Deliverables: - Responsive layout refinement. - Representative
physical-phone and mobile-browser testing. - Touch interaction and globe
picking verification. - Overlapping-marker chooser reliability. -
Mobile performance and memory checks. - WebGL fallback/recovery on
phones. - Mobile accessibility and regression testing.

Exit criteria: - Actual device, browser, scenarios, results, and
limitations are recorded. - Mobile-only issues are resolved or documented.
- The event overlap chooser touch issue is corrected and verified or
documented as a remaining release limitation. - Mobile behavior is
accepted for final release.

### M-02 --- Mobile polish and regression protection

Prerequisites: M-01.

Deliverables: - Dedicated mobile layout/polish corrections. -
Regression protection for corrected touch/picker behavior. - Final
mobile known-limitations list.

Exit criteria: - Mobile corrections do not weaken shared-component
architecture or desktop behavior. - Automated/regression checks cover
corrected behavior where practical. - Final release readiness can proceed.

The known mobile issue remains: **The event overlap chooser appears briefly
and disappears automatically during touch interaction.** It remains
documented until corrected and verified in this dedicated phase.

------------------------------------------------------------------------

# 17. Repository documentation

Recommended repository-level documentation:

``` text
PULSE/
  PULSE_MASTER_SPEC.md       # This document: product and engineering source of truth
  README.md                  # Setup, run, test, build, deploy
  CHANGELOG.md               # User-visible and technical changes
  docs/
    ARCHITECTURE.md          # Current implemented architecture
    DATA_SOURCES.md          # Verified endpoints, terms, attribution, quotas
    DESIGN_SYSTEM.md         # Approved design tokens and components
    DEVELOPMENT_STATUS.md   # Phase/task status and verification evidence
    DECISIONS.md             # Architecture Decision Records (ADRs)
    TESTING.md               # Test commands and QA procedures
  src/
  public/
  tests/
```

Do not create documents that duplicate this master specification without
a clear purpose. The master spec describes intended behavior;
architecture documentation describes what is actually implemented.

------------------------------------------------------------------------

# 18. AI coding-agent operating contract

This section is mandatory for Antigravity and any other AI coding agent.

## 18.1 Before starting work

1.  Read `PULSE_MASTER_SPEC.md` completely.
2.  Read `README.md` and relevant architecture/status documents.
3.  Inspect the actual repository structure and package configuration.
4.  Inspect the relevant existing source files and tests before
    proposing edits.
5.  Identify the current phase and exact task.
6.  Separate observed facts from assumptions and proposals.
7.  Check official documentation for any external API, dependency, or
    license affected by the task.
8.  Identify scope, risks, dependencies, and acceptance criteria.

Do not assume a file exists because it is listed in this specification.
Inspect the repository.

## 18.2 Before modifying code

-   State the intended changes and why they are necessary.
-   Prefer focused changes over broad rewrites.
-   Preserve existing working behavior unless a change is required.
-   Do not rewrite unrelated files.
-   Do not add dependencies without explaining why.
-   Do not change frameworks or core architecture without approval.
-   Do not introduce paid services, billing, API keys, or accounts.
-   Do not silently weaken tests or remove functionality to make a build
    pass.
-   Do not create fake data in production paths.
-   Use fixture/mock data only in clearly identified development/test
    contexts.

## 18.3 Implementation requirements

-   Use TypeScript types for domain and provider boundaries.
-   Validate untrusted external data at runtime.
-   Keep provider adapters independent.
-   Keep UI components separate from provider parsing.
-   Keep secrets out of client code and repository history.
-   Handle loading, empty, stale, partial, and error states.
-   Make controls functional; do not deliver decorative controls that
    imply behavior.
-   Ensure keyboard and touch alternatives for globe interactions.
-   Avoid unnecessary abstraction and speculative frameworks.
-   Add tests for new behavior and bug fixes.
-   Keep code readable and consistent with the existing project
    conventions.

## 18.4 Verification after changes

Run the applicable: - Dependency/install check. - Lint. - Type check. -
Unit/component tests. - Production build. - Relevant browser/manual
tests.

Report the exact commands and outcomes. If a command cannot be run,
state why. Never claim a test passed unless it was actually executed and
passed.

## 18.5 Required completion report

Every implementation task must conclude with:

``` text
TASK:
PHASE:
RESULT: COMPLETE / PARTIAL / BLOCKED

INSPECTED:
- Relevant files and systems inspected.

CHANGED:
- Files created, modified, or deleted.
- Purpose of each change.

IMPLEMENTATION:
- What now works.
- Important technical decisions.

VERIFICATION:
- Commands run.
- Test/build results.
- Manual checks performed.

REMAINING:
- Known issues.
- Unverified behavior.
- Follow-up work.

COST / SECURITY:
- Confirm no paid dependency or service was introduced.
- Confirm no secret was exposed.
- List any provider terms or security concerns discovered.
```

## 18.6 Challenge weak decisions

The agent must not agree automatically with a proposed implementation.
If a design is fragile, unnecessarily complex, insecure, expensive,
poorly supported, or inconsistent with this specification: 1. Explain
the issue. 2. Identify the evidence. 3. Offer a better alternative. 4.
State trade-offs. 5. Ask for approval when the alternative changes an
approved product or architectural decision.

The goal is a reliable product, not simply fast code generation.

## 18.7 Stop conditions

Stop and report before proceeding if: - A requested feature requires
payment or a billing account. - A provider's terms prohibit the intended
use. - A secret would need to be exposed in frontend code. - A major
architecture change appears necessary. - Existing code has an
unexplained destructive or data-loss risk. - Requirements conflict. -
Tests reveal a regression that cannot be safely resolved within the
task. - The agent cannot verify a critical assumption.

------------------------------------------------------------------------

# 19. Acceptance criteria for the first public release

PULSE is ready for its first public release only when all mandatory
criteria below are met.

## Product

-   [ ] Product identity and purpose are clear.
-   [ ] User can open the app without creating an account.
-   [ ] Main globe and event list are usable.
-   [ ] At least the USGS earthquake integration works with real data.
-   [ ] Event details show source and timestamps where available.
-   [ ] Filters update the feed and globe consistently.
-   [ ] Search/place navigation behaves honestly within its supported
    scope.

## Data integrity

-   [ ] External responses are validated.
-   [ ] Missing data is not fabricated.
-   [ ] Provider failures are isolated.
-   [ ] Stale data is labelled.
-   [ ] Original sources are linked.
-   [ ] Event and fetch timestamps are distinct.
-   [ ] Data attribution and license information are documented.

## Experience

-   [ ] Desktop layout works.
-   [ ] Mobile layout works.
-   [ ] Keyboard navigation is usable.
-   [ ] Reduced-motion preference is respected.
-   [ ] WebGL failure has a useful fallback.
-   [ ] Loading, empty, stale, and error states exist.

## Engineering

-   [ ] Clean install works.
-   [ ] Lint/type checks pass.
-   [ ] Automated tests pass.
-   [ ] Production build passes.
-   [ ] No secrets are committed.
-   [ ] No paid dependency or service is required.
-   [ ] Deployment steps are documented.
-   [ ] Known limitations are published.

------------------------------------------------------------------------

# 20. Open decisions and verification register

These items must be resolved during discovery or before their relevant
phase. Do not silently assume answers.

  -------------------------------------------------------------------------
  ID                Decision /         Initial direction Required action
                    question                             
  ----------------- ------------------ ----------------- ------------------
  D-01              Globe engine       Globe.GL +        Verify current
                                       Three.js          maintenance,
                                                         license,
                                                         compatibility, and
                                                         performance

  D-02              Earth texture      Free/open asset   Verify license,
                                       or procedural     attribution,
                                       material          resolution, and
                                                         hosting

  D-03              Country boundaries Optional GeoJSON  Find a suitable
                                       layer             licensed source;
                                                         defer if uncertain

  D-04              News geolocation   GDELT records     Validate semantics
                                       where defensible  and geographic
                                                         confidence

  D-05              Weather source     Open-Meteo        Confirm license
                                       candidate         permits intended
                                                         use; otherwise
                                                         choose alternative

  D-06              Launch source      Launch Library 2  Verify current API
                                       candidate         access, quotas,
                                                         and terms

  D-07              Internet           OONI candidate    Research
                    indicators                           measurement
                                                         meaning and
                                                         suitability

  D-08              Place              Not selected      Verify a free,
                    search/geocoding                     policy-compliant
                                                         provider or use a
                                                         limited local
                                                         dataset

  D-09              Hosting            GitHub Pages      Verify current
                                       candidate         plan restrictions
                                                         and public
                                                         repository
                                                         requirements

  D-10              Local AI           Optional Ollama   Test
                                                         hardware/model
                                                         practicality;
                                                         never make it a
                                                         core dependency

  D-11              PWA                Later             Define meaningful
                                                         offline
                                                         requirements
                                                         before
                                                         implementation

  D-12              Commercial use     Not assumed       Recheck all source
                                                         licenses before
                                                         any commercial
                                                         release
  -------------------------------------------------------------------------

## 20.1 Decision record format

Material decisions should be recorded in `docs/DECISIONS.md`:

``` text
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

------------------------------------------------------------------------

# 21. Initial project setup checklist

Before implementation begins:

-   [ ] Confirm repository name and visibility.
-   [ ] Create the project repository.
-   [ ] Add this `PULSE_MASTER_SPEC.md` at repository root.
-   [ ] Verify Node.js and package manager versions.
-   [ ] Create the Vite + React + TypeScript baseline.
-   [ ] Add only necessary development dependencies.
-   [ ] Set up lint, formatting, type checking, and tests.
-   [ ] Create `README.md`.
-   [ ] Create `docs/DEVELOPMENT_STATUS.md`.
-   [ ] Record the first architecture decisions.
-   [ ] Run a clean install and production build.
-   [ ] Begin Phase 1 only after Phase 0 exit criteria pass.

------------------------------------------------------------------------

# 22. Product success criteria

PULSE should succeed on more than visual spectacle.

### Usability

A new user can understand the interface and inspect an event without
instructions.

### Trust

A user can identify where information came from, when it was updated,
and what remains uncertain.

### Resilience

The product remains useful when one or more public providers are
unavailable.

### Performance

The globe and event exploration remain responsive on ordinary modern
devices.

### Cost

The planned public version can be built and operated without mandatory
paid services, subject to provider terms and free hosting limitations.

### Extensibility

A new data provider can be integrated through an isolated adapter
without rewriting the globe or event-detail system.

### Distinctiveness

PULSE combines an immersive global view with practical source-linked
information and clear explanations, rather than being merely a
decorative globe or a list of headlines.

------------------------------------------------------------------------

# 23. Final guiding statement

**PULSE is a source-transparent window into events happening across our
planet.**

The globe is the interface, data is the foundation, and explanations are
the intelligence layer.

Build the reliable product first. Add visual spectacle only when it
improves understanding. Never sacrifice accuracy, privacy,
accessibility, maintainability, or the zero-cost constraint for a
feature that merely looks impressive.
