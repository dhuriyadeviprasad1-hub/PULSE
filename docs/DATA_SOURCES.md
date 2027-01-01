# Data Sources

No external data provider has been approved or integrated.

## Approval requirements

Every provider must comply with PULSE's zero-cost requirement: the intended
functionality must not require paid services, a paid plan, or a billing
account. A public endpoint or free access tier alone does not establish
approval.

Before any integration, verify current official documentation and record:

- Official documentation, endpoint, and response schema.
- Authentication requirements and browser CORS access.
- Quotas, rate limits, and fair-use restrictions.
- Licensing, commercial-use terms, redistribution and caching conditions.
- Attribution requirements.
- Update frequency, latency, reliability, and known limitations.
- Fallback behavior and whether the intended use remains zero-cost.

Recheck terms immediately before implementation. Do not bypass access
controls, rate limits, or provider restrictions.

## Provider review register

The providers mentioned below are candidates in the master specification,
not approved integrations.

| Provider / data area | Review status | Notes |
| --- | --- | --- |
| USGS earthquakes | APPROVED WITH CONDITIONS (2026-12-31) | Use official `all_day.geojson` summary feed for MVP display. Preserve USGS attribution/source links, original USGS event links, and contributor/network identity (`net`, `sources`, `ids`). Review third-party contributor rights before public display, redistribution, or reuse, whether or not PULSE is commercial. |
| NASA EONET natural events | APPROVED WITH CONDITIONS (2027-01-01) | Technical API suitable for global natural-event visualization. Use for visualization/links only until source-specific display/reuse rights and third-party contributor/source rights are explicitly reviewed. Preserve EONET attribution, original source links, event/category/source metadata, and the EONET visualization/general-information disclaimer. |
| Open-Meteo weather | INSUFFICIENT EVIDENCE (2027-01-01) | Free API is non-commercial-only with stated limits. PULSE's commercial/non-commercial status is unresolved, and D-12 does not assume commercial use. Do not approve the free tier for PULSE until status is explicit. Paid subscription is outside the zero-cost requirement. |
| MET Norway locationforecast | SELECTED PRIMARY GLOBAL WEATHER (2027-01-01) | Selected PULSE primary global weather provider. Current/forecast point data for any location on Earth, with higher-resolution/hourly Nordic coverage and 6-hourly rest-of-world updates. No API key; unique User-Agent required. Preserve MET Norway attribution, CC BY 4.0/NLOD conditions, request cadence/caching, and forecast/current/model-derived distinctions. Global severe-weather alerts remain unresolved. |
| NOAA/NWS weather API | DEFERRED OPTIONAL US-ONLY SUPPLEMENTAL (2027-01-01) | Optional US-only supplemental current/forecast/alerts/observations candidate. No API key; User-Agent identification required. Use for US coverage only. Recheck official disclaimer/terms before any integration. |
| GDELT news discovery | Not reviewed | Candidate; validate terms and geographic confidence. |
| Launch Library 2 spaceflight | Not reviewed | Candidate; verify access and quotas. |
| OONI internet measurements | Not reviewed | Candidate; research meaning and suitability. |

## Provider approval record

Copy and complete this record for each provider before integration:

```text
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

## Earth imagery asset register

### GQ-03 potential imagery research candidates — UNAPPROVED

- **Status:** Research candidates only. No provider is selected.
- **MapTiler:** Potential future progressive satellite tile/imagery research
  candidate. Commercial/non-commercial rights, attribution, API keys/accounts,
  free-tier limits/pricing, caching/redistribution restrictions, global
  coverage and India city-level resolution require separate official review.
- **Mapbox:** Potential future progressive satellite tile/imagery research
  candidate. Commercial/non-commercial rights, attribution, API keys/accounts,
  free-tier limits/pricing, caching/redistribution restrictions, global
  coverage and India city-level resolution require separate official review.
- **Other legally suitable alternatives:** May be researched later if they
  provide suitable progressive satellite imagery, current terms, attribution,
  coverage and city-level resolution. No alternative is selected.
- **Google Earth imagery:** Not assumed reusable. Any future use would require
  separate rights/terms investigation and explicit approval.
- **GQ-03 gate:** Separate explicit owner authorization is required before
  GQ-03 research or implementation begins. Eventual implementation should
  follow GQ-01 owner acceptance. This register does not approve any provider,
  API key, account, dependency or integration.

### NASA Blue Marble: Next Generation — September 2004

- **Dataset:** Blue Marble: Next Generation — Base Map with Topography and
  Bathymetry.
- **Dataset date:** September 2004.
- **Official dataset page:**
  `https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/`
- **Exact JPEG URL:**
  `https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/september/world.topo.bathy.200409.3x5400x2700.jpg`
- **Verified file:** Valid baseline JPEG, 5400×2700, 2,402,871 bytes.
- **SHA-256:** `4c6723e79dc7c1bdb8c193cdf8f946b10b9407bc9fd1164cdf5e75d0aa79ad3b`.
- **Projection/coverage:** The official dataset page labels the 5400×2700
  entry as global and 8 km/pixel. The exact JPEG is a global equirectangular
  world map suitable for Globe.GL's `globeImageUrl`.
- **Credits:** Exact dataset page metadata identifies the creator as NASA
  Earth Observatory. The page title is “Blue Marble: Next Generation with
  Topography and Bathymetry.”
- **Reuse/redistribution:** NASA's official media usage guidelines state that
  NASA content — including texture maps and polygon data — is generally not
  subject to U.S. copyright, and NASA should be acknowledged. Commercial use
  must not explicitly or implicitly convey NASA endorsement. NASA also states
  that it occasionally uses third-party copyright-protected material on its
  website; that material is marked and NASA's use does not convey rights to
  others.
- **Third-party notice:** The exact official dataset page HTML retrieved for
  this record did not show a separate third-party copyright notice or
  restriction. The page also did not provide a source-specific licence
  statement beyond the general NASA media guidance.
- **Evidence limitation:** General NASA media guidance does not by itself
  prove a source-specific unrestricted redistribution licence. PULSE records
  the exact asset URL, creator, general NASA conditions, and absence of a
  visible third-party notice. A final public redistribution decision should
  recheck the exact official page and NASA media guidance immediately before
  release.
- **Local use:** Stored locally in PULSE as
  `src/app/globe/earth-nasa-september-2004.jpg`. No runtime external asset
  request is introduced.

### USGS earthquakes — P2-01 approval record

Verified on: 2026-12-31.

```text
Provider: U.S. Geological Survey (USGS) Earthquake Hazards Program / ANSS ComCat
Official documentation:
  https://earthquake.usgs.gov/fdsnws/event/1/
  https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
  https://earthquake.usgs.gov/data/comcat/data-eventterms.php
  https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits
  https://www.usgs.gov/information-policies-and-instructions/acknowledging-or-crediting-usgs
Endpoint:
  https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
Authentication:
  None required for the official summary feed.
CORS:
  Verified by live headers and OPTIONS probes. GET and OPTIONS are allowed,
  Access-Control-Allow-Origin: *, Access-Control-Allow-Headers: *,
  Access-Control-Allow-Methods: GET, OPTIONS.
Rate limits:
  No explicit request quota or rate limit was found in the current official
  docs. FDSN limit is capped at 20,000. FDSN time/area limits are described
  as evaluated but not enforced yet and may be rejected in the future.
Commercial-use status:
  The current official USGS Copyrights and Credits policy states that
  USGS-authored or produced material is considered in the U.S. public domain.
  This applies to USGS-authored or produced material; it does not establish
  blanket public-domain status for every third-party contribution included
  in ComCat. ComCat can include network-contributed records, and the USGS
  policy does not establish third-party contributor rights. Conditional
  approval only.
Attribution:
  Current USGS policy asks for proper credit. Use "Credit: U.S. Geological
  Survey" and link to the original USGS event page. Preserve net/sources/ids
  and identify contributing networks where available.
Caching/redistribution:
  Live feed headers returned Cache-Control: public, max-age=60 and
  Last-Modified. Local caching is permitted for the intended MVP, but
  PULSE public display of event information is itself a form of reuse.
  Third-party contributor records require separate rights review before
  public display, redistribution, or reuse, whether or not PULSE is
  commercial. USGS public-domain status is stated for the United States;
  international reuse may require additional rights consideration.
Data latency:
  Official GeoJSON summary docs state all summary feeds update every minute.
  Live feed headers showed Last-Modified and max-age=60.
Known limitations:
  The linked Feed Lifecycle Policy URL currently returns HTTP 404.
  No explicit request quota/rate limit is documented.
  Event status can be automatic or reviewed; preliminary/revised values can
  change. Magnitude/depth/location uncertainty and reference depth semantics
  require honest presentation. A feed feature can have missing/null fields.
Fallback:
  Preserve usable cached data and label stale/unavailable state. Provider
  failure must not crash unrelated UI.
Verified on:
  2026-12-31.
Decision:
  APPROVED WITH CONDITIONS — use all_day.geojson for the MVP display
  integration. FDSN custom query remains deferred unless a later task needs it.
```

The direct official USGS Copyrights and Credits page returned HTTP 403 from
this environment. Its official content was retrieved through a text-rendering
proxy on 2026-12-31; the official URL remains authoritative and should be
rechecked immediately before integration.

The P2-01 approval does not independently clear every ComCat record for
unrestricted worldwide reuse. Preserve `net`, `sources`, and `ids`, and link
to the original USGS event page.

P2-03 implements a fail-closed publication-policy boundary. The default
policy is `NO_PUBLICATION`; conditional contributor-review records remain
hidden. An explicit approval policy path is testable but no production
allowlist was invented. Live public display remains blocked until
contributor-rights review is explicitly documented.

P2-04 is a deferred rights-review/publication follow-up milestone. It is not
an implementation approval. It requires external evidence supporting
public display/reuse, explicit source-specific authorization, applicable
attribution/licensing conditions, and a tested approval mechanism. It is not
a prerequisite for P3-01.

## P3-01 source research — 2027-01-01

P3-01 independently evaluated NASA EONET and weather candidates. This is
research/approval evidence only. It does not activate any live integration.

### NASA EONET — APPROVED WITH CONDITIONS

```text
Provider: NASA Earth Observatory Natural Event Tracker (EONET)
Official documentation:
  https://eonet.gsfc.nasa.gov/docs/v3
  https://eonet.gsfc.nasa.gov/what-is-eonet
  https://eonet.gsfc.nasa.gov/api/v3/categories
  https://eonet.gsfc.nasa.gov/api/v3/events
  https://eonet.gsfc.nasa.gov/api/v3/events/geojson
  https://eonet.gsfc.nasa.gov/api/v3/sources
  https://eonet.gsfc.nasa.gov/api/v3/layers
  https://www.nasa.gov/nasa-brand-center/images-and-media/
Endpoint:
  https://eonet.gsfc.nasa.gov/api/v3/events
  https://eonet.gsfc.nasa.gov/api/v3/events/geojson
Authentication:
  None documented for the API.
CORS:
  Verified live GET/OPTIONS with Access-Control-Allow-Origin: *. OPTIONS
  returned GET only; Access-Control-Max-Age: 0.
Rate limits:
  Live response headers showed X-RateLimit-Limit: 60 and
  X-RateLimit-Remaining. The official docs did not state a quota/rate limit.
  The 60/min header is verified behavior, not an official documented promise.
Pagination:
  limit is documented. No offset/cursor pagination was found in v3 docs.
  Use days/start/end/bbox/category/source/magnitude filters for bounded
  retrieval. A complete global history cannot be assumed from limit alone.
Status/lifecycle:
  status=open is default; status=closed/all are available. closed is null
  while open and includes a date when EONET considers the event closed.
  EONET cautions that closed may not accurately represent absolute ending.
Geometry/time:
  Event geometry is an array of date/GeoJSON Point-or-Polygon observations.
  Dates are often 00:00Z unless a source supplied a time. GeoJSON output
  supports FeatureCollection data. A line-string geometryDates field is
  documented for Event GeoJSON output, but the Event object field table says
  geometry is Point or Polygon. Geometry complexity requires adapter validation.
Categories:
  Current categories endpoint listed drought, dustHaze, earthquakes, floods,
  landslides, manmade, seaLakeIce, severeStorms, snow, tempExtremes,
  volcanoes, waterColor, and wildfires.
Licensing/redistribution:
  No explicit EONET API data licence or redistribution permission was found
  in the official v3 docs or EONET About/Disclaimer. NASA Images and Media
  guidelines apply to NASA images/media, not automatically to API metadata.
  NASA web-policy URL currently returned 404 from this environment. Do not
  infer blanket U.S.-government public-domain status or unrestricted
  redistribution for EONET metadata or third-party source records.
Attribution:
  EONET About/Disclaimer says metadata/services are visualization/general
  information only and not official spatial/temporal extent. Preserve
  "NASA EONET" attribution and link to the EONET event/API record. Preserve
  original source IDs/URLs. The NASA Images and Media page asks NASA
  acknowledgement for NASA content, but it does not establish API metadata
  licensing.
Caching:
  Live event response returned Cache-Control: no-cache, private. No
  official cache-duration rule was found. Revalidation/caching behavior
  must be designed conservatively.
Reliability:
  EONET metadata may be approximations; spatial/temporal extents are based
  on multiple sources. Source update cadence and event closure accuracy vary.
  Event/source/category metadata can be missing/null. A live response
  showed current open events and source-specific URLs.
Decision:
  APPROVED WITH CONDITIONS — technical API is suitable for global natural-
  event visualization. Integration may proceed only with:
  1. explicit source-specific display/reuse rights review for EONET metadata;
  2. third-party source/contributor rights review before redistribution,
     public reuse, or any claim of authoritative status;
  3. EONET attribution, event/API links, original source links/IDs, and
     visualization/general-information disclaimer;
  4. conservative cache/error/fallback behavior and geometry validation;
  5. no claim that EONET is an official emergency warning authority.
```

### Open-Meteo — INSUFFICIENT EVIDENCE

```text
Official documentation:
  https://open-meteo.com/en/docs
  https://open-meteo.com/en/licence
  https://open-meteo.com/en/terms
  https://open-meteo.com/en/docs/historical-forecast-api
Authentication:
  Free API does not require an API key.
Free access:
  Free API is explicitly non-commercial-only. Current terms state 10,000
  calls/day, 5,000/hour and 600/minute. Commercial use or additional calls
  requires a paid API subscription. PULSE's commercial/non-commercial status
  is unresolved, and D-12 does not assume commercial use.
Commercial-use:
  Free tier is not suitable for commercial use or ad/subscription products.
  Paid subscription is outside PULSE's zero-cost requirement.
Attribution/licence:
  API data is CC BY 4.0. A link next to displayed Open-Meteo data is required.
  The licence page requires appropriate credit, licence link, and indication
  of changes. Data sources include multiple national providers with separate
  underlying licences; Open-Meteo's licence page lists them.
CORS:
  Verified live GET with Access-Control-Allow-Origin: *. OPTIONS returned
  allowed GET/POST/OPTIONS and headers.
Coverage:
  Forecast API combines national models and global models; resolution/model
  coverage varies. Current conditions and 16-day forecasts are documented.
Historical:
  Historical forecast API is documented; archive availability and model
  coverage vary. Historical observations/archive are separate APIs and require
  separate review.
Caching:
  No explicit Open-Meteo cache-duration rule was found in the reviewed
  official terms/licence pages. Current terms state IP/application rate
  limits and block misuse. A future integration must use provider-approved
  caching and freshness behavior.
Reliability:
  Open-Meteo explicitly disclaims accuracy/completeness and uninterrupted
  availability. Model coverage/variables vary by location and model.
Decision:
  INSUFFICIENT EVIDENCE — the provider is technically capable, but PULSE's
  commercial/non-commercial status and intended public-release use are
  unresolved. The free tier cannot be approved for commercial use. A paid
  subscription is excluded by zero-cost. Re-evaluate only after owner
  explicitly classifies PULSE's intended use and confirms the free tier
  remains available under current terms.
```

### MET Norway locationforecast — APPROVED WITH CONDITIONS

```text
Official documentation:
  https://api.met.no/weatherapi/locationforecast/2.0/documentation
  https://api.met.no/weatherapi/locationforecast/2.0/swagger
  https://www.met.no/en/free-meteorological-data/Licensing-and-crediting
Endpoint:
  https://api.met.no/weatherapi/locationforecast/2.0/complete
  https://api.met.no/weatherapi/locationforecast/2.0/compact
Authentication:
  No API key. Unique User-Agent identification is required; missing/banned
  User-Agent receives 403.
CORS:
  Verified live GET with Access-Control-Allow-Origin: * and
  Access-Control-Allow-Methods: GET. Access-Control-Allow-Headers: Origin.
Coverage:
  Official docs say forecasts for any location on Earth, next nine days.
  Nordic data has most variables and hourly updates; rest of world every
  6 hours. Resolution varies by model.
Current/forecast:
  JSON timeseries provides instant details and next-hour/next-six/next-twelve
  summaries. PULSE can derive current conditions from the first instant.
  A dedicated current-conditions endpoint was not identified.
Update/caching:
  Nordic updates hourly; rest of world every 6 hours. Requests are cached
  for random intervals. Docs advise not repeating identical requests more
  than every 30 minutes for Nordic or every 3 hours elsewhere.
Historical:
  API serves current forecasts only. Historical forecast model data in
  NetCDF is available via THREDDS for Nordic/Arctic; global model data
  requires ECMWF contact. Historical observations/archive require separate
  review.
Licensing:
  MET Norway says official data/products are freely available for use,
  dissemination and further processing, subject to applicable terms.
  Data/products are under NLOD and CC BY 4.0. Credit MET Norway as source.
Attribution:
  Use "Data from The Norwegian Meteorological Institute" or "Based on data
  from MET Norway". Link to MET Norway where practical.
Quotas:
  No explicit request quota was found in the reviewed official docs.
  Unique User-Agent and request-cadence rules are mandatory.
Reliability:
  Forecast quality/resolution varies; rest-of-world has fewer variables/
  lower update frequency. Data is a forecast, not authoritative warnings.
Decision:
  APPROVED WITH CONDITIONS — viable zero-cost global current/forecast
  candidate. Use only with MET Norway attribution, CC BY 4.0/NLOD terms,
  unique User-Agent, request-cadence/caching rules, honest forecast
  uncertainty, and no claim of official warnings. Global severe-weather
  alerts remain unresolved; locationforecast does not replace alert data.
```

### NOAA/NWS weather API — APPROVED WITH CONDITIONS

```text
Official documentation:
  https://api.weather.gov/openapi.json
  https://api.weather.gov/alerts
  https://api.weather.gov/points/{latitude},{longitude}
  https://www.weather.gov/disclaimer
  https://www.weather.gov/terms
Endpoint:
  https://api.weather.gov
Authentication:
  No API key. NWS API documentation requires a User-Agent header identifying
  the application/contact. Live probe used a descriptive User-Agent.
CORS:
  Verified live GET with Access-Control-Allow-Origin: *. API OpenAPI
  describes alerts, points, gridpoints, observations, stations and zones.
Coverage:
  US National Weather Service coverage, including US territories where
  supported. Not global.
Current/forecast/alerts:
  Points maps coordinates to forecast office/grid; gridpoints provides
  forecast data; stations/observations provides observations; alerts
  provides active alerts and alert collections. Current conditions are
  observation-based; a dedicated all-world current endpoint does not exist.
Historical:
  Observation list endpoints support start/end and pagination. Historical
  forecast/archive availability requires separate review.
Update/caching:
  Live points response returned Cache-Control: public, max-age=58344,
  s-maxage=86400. Alert collection returned updated timestamp. No universal
  update interval was found in the reviewed official docs.
Licensing/terms:
  Official weather.gov disclaimer/terms URLs were identified but direct
  retrieval timed out in this environment. The Open-Meteo licence page
  lists NOAA NCEP under weather.gov/disclaimer. Do not claim a blanket
  public-domain/redistribution permission from this evidence alone.
Attribution:
  Preserve NOAA/NWS attribution and original API links. Recheck official
  disclaimer/terms immediately before integration.
Quotas:
  No explicit request quota/rate limit was found in the reviewed official
  OpenAPI/docs. A descriptive User-Agent is required.
Reliability:
  US forecast/alerts are authoritative NWS products, but the API is a
  delivery service and may have outages. Alerts are not a substitute for
  emergency warning systems.
Decision:
  APPROVED WITH CONDITIONS — US-only supplemental source for NWS
  observations, forecasts and alerts. It cannot satisfy global weather
  coverage. Use only after official weather.gov disclaimer/terms are
  rechecked, attribution/original links are preserved, User-Agent is
  unique, and US-only scope is stated. Global severe-weather indicators
  remain unresolved.
```

### Weather source decision

**APPROVED WITH CONDITIONS** for a two-part candidate architecture:

1. MET Norway locationforecast as the zero-cost global current/forecast
   candidate, subject to attribution, User-Agent, cadence/caching and
   forecast-uncertainty conditions.
2. NOAA/NWS as a US-only supplemental observations/forecast/alerts source,
   subject to rechecking official disclaimer/terms and preserving attribution.

This does not approve a global severe-weather-alert source. MET Norway
locationforecast does not provide a global alert feed; the reviewed MET
metalerts URL was unavailable/404. NWS is US-only. Open-Meteo remains
**INSUFFICIENT EVIDENCE** because PULSE's commercial/non-commercial status
is unresolved and the free tier is non-commercial-only.

### P3-02 provider scope — owner decision 2027-01-01

- MET Norway Locationforecast is PULSE's primary global weather provider.
- NOAA/NWS is deferred as an optional US-only supplemental provider. It is
  not a P3-02 implementation target. Recheck official disclaimer/terms
  before any future integration.
- Open-Meteo is excluded under the current decision. Do not integrate its
  free non-commercial-only API.
- NASA EONET remains APPROVED WITH CONDITIONS. P3-02 may implement adapter,
  validation, normalization, fixture tests and UI presentation only under a
  fail-closed publication boundary. Unrestricted public live display or
  redistribution remains blocked until EONET metadata display/reuse rights
  and third-party source/contributor rights are explicitly resolved.
- No global severe-weather alert provider is approved. Global alerts remain
  outside P3-02.
- P2-03 USGS public live display remains blocked. P2-04 remains deferred
  and is not a P3-02 prerequisite.
