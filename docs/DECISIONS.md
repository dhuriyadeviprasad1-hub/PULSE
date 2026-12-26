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

The initial UI values are not a final design system. The master
specification's verification register remains open. In particular, the globe
engine and assets, data-provider terms, place search, hosting eligibility,
optional local AI, and PWA scope must be reviewed before their relevant
implementation.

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
