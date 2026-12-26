# Decision Log

This log records decisions and open questions from the
[master specification](../PULSE_MASTER_SPEC.md). A direction described as
recommended or provisional is not an accepted implementation decision.

## Established constraints

| Topic | Established direction | Reference |
| --- | --- | --- |
| Product identity | Name: PULSE. Tagline: “The world never stops.” | Sections 1.1–1.2 |
| Cost | Zero-cost operation is a hard constraint. | Sections 1.5 and 11 |
| Initial privacy posture | No account or personal profile is required. | Section 12.1 |
| Provider integrations | Isolate providers behind adapters and normalize data. | Sections 7–8 |
| Architecture default | Frontend-first; a hosted backend is not required by default. Reassess only when justified. | Section 8.6 |
| Product trust | Present sourced information transparently; PULSE is not an emergency authority. | Sections 1.3 and 12.3 |

## Initial recommendations, not final implementation decisions

- TypeScript, React, and Vite are the initial recommended language, UI, and
  build tooling.
- Globe.GL with Three.js is the initially preferred globe route, subject to
  maintenance, license, compatibility, and performance verification.
- Suggested libraries, hosting, and provider sources require current review
  before adoption.

## Open decisions

The master specification's verification register remains open. In
particular, the globe engine and assets, data-provider terms, place search,
hosting eligibility, optional local AI, and PWA scope must be reviewed before
their relevant implementation.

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
