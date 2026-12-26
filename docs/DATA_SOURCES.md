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
| USGS earthquakes | Not reviewed for integration | Intended MVP candidate; verify current terms and technical requirements. |
| NASA EONET natural events | Not reviewed | Candidate for a later phase. |
| Open-Meteo weather | Not reviewed | Candidate; verify license and usage conditions. |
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
