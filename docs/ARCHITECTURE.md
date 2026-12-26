# Architecture

This document will describe the architecture that is actually implemented.
The [master specification](../PULSE_MASTER_SPEC.md) is authoritative for
product intent and constraints.

## Current status

Application implementation has not started. The architecture below is a
documentation template and initial direction only; it is pending
implementation and verification.

## System overview

- **Application structure:** Pending implementation.
- **Rendering and globe:** Pending implementation and library verification.
- **State management:** Pending implementation.
- **Provider integration:** The specification proposes isolated provider
  adapters and normalized event data; implementation is pending.
- **Persistence and caching:** Pending implementation.
- **Deployment:** Pending verification.

## Proposed boundaries

Record the implemented boundaries and their responsibilities here after the
project foundation is established. The module layout in the master
specification is a proposal, not a requirement to create every directory.

## Architecture decisions to verify

- Confirm framework and tool compatibility before establishing the
  application baseline.
- Verify dependencies, licenses, maintenance, and bundle impact before
  adoption.
- Record a globe implementation decision after comparing the specification's
  preferred route with current maintenance, license, compatibility, and
  performance evidence.
- Keep any backend or proxy decision conditional on verified provider needs,
  zero-cost operation, and security implications.

## Implementation and verification record

| Area | Implemented design | Verification evidence |
| --- | --- | --- |
| Application shell | Pending | Pending |
| Data integration | Pending | Pending |
| Globe and rendering | Pending | Pending |
| Persistence | Pending | Pending |
| Deployment | Pending | Pending |
