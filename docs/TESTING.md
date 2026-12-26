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

`src/app/App.test.tsx` contains focused checks that:

- The application renders its main landmark.
- The PULSE identity and tagline are visible.
- The development placeholder states that no live data is connected.

## Known gaps

- No provider, normalization, cache, globe, interaction, or end-to-end tests
  exist because those features have not been implemented.
- The manual browser/device matrix in Section 15.2 of the master specification
  remains outstanding.
- Record the exact verification results in
  [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md).

Automated tests must continue to use deterministic fixtures and must not
depend on live public APIs. Follow the master specification's Definition of
Done for future work.
