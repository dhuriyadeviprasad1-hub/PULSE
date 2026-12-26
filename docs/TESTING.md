# Testing

Testing expectations are defined in
[Section 15 of the master specification](../PULSE_MASTER_SPEC.md#15-testing-and-quality-assurance).
No application tests have been created or run.

## Status

Test tooling, commands, and test suites are pending project setup.

## Planned test layers

As implementation begins, define and document relevant tests for:

- **Unit:** Provider parsing, normalization, validation, freshness, mapping,
  and caching behavior.
- **Component:** Filters, event feed and details, search, loading/error states,
  and accessible interactions.
- **Integration:** Provider-to-event pipeline, cache fallback, partial
  provider availability, refresh behavior, and selection consistency.
- **End-to-end:** Application startup, globe or fallback, event selection,
  filtering, source links, and mobile usability.

Use deterministic fixtures and mocked network responses; automated tests
must not depend on live public APIs.

## Commands and procedures

| Check | Command / procedure | Status |
| --- | --- | --- |
| Unit and component tests | To be determined after test tooling is established. | Not configured |
| Integration tests | To be determined after test tooling is established. | Not configured |
| End-to-end tests | To be determined after browser tooling is established. | Not configured |
| Manual QA matrix | Follow the environments and cases in Section 15.2 of the master specification. | Not started |

## Completion expectations

Follow the master specification's Definition of Done: relevant automated
tests and build/type checks must pass, visual or interaction changes require
manual verification, and limitations and results must be reported.
