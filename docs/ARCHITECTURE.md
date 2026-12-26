# Architecture

The [master specification](../PULSE_MASTER_SPEC.md) is authoritative for
product intent and constraints. This document separates the current
implementation from future architecture.

## Current status

The Phase 0 foundation uses React, TypeScript, and Vite. The application is a
client-rendered shell with no router, server, provider, globe, or persistent
state.

## Project structure

```text
index.html
eslint.config.mjs
package.json
package-lock.json
tsconfig.json
vite.config.ts
src/
  app/
    App.tsx
    App.test.tsx
  main.tsx
  styles/
    global.css
  test/
    setup.ts
```

## Entry points and boundaries

- `index.html` provides document metadata and the React mount element.
- `src/main.tsx` loads global styling and mounts the app in React Strict Mode.
- `src/app/App.tsx` renders the basic identity and honest development status;
  it contains no event data or product feature behavior.
- `src/styles/global.css` defines the initial dark-first tokens, responsive
  shell styling, focus outline, and reduced-motion handling.
- `src/app/App.test.tsx` tests behavior visible in the rendered shell.
- `src/test/setup.ts` registers jest-dom matchers and test cleanup.
- `vite.config.ts` configures the React plugin and Vitest's jsdom environment.
- `tsconfig.json` enables strict, no-emit TypeScript checking for app and Vite
  configuration files.
- `eslint.config.mjs` uses ESLint's flat config with JavaScript and
  TypeScript recommended rules.
- No environment variables are required by the current application or
  configuration. Add an environment example only when a legitimate variable
  is introduced; never expose secrets in client-side Vite variables.

Tests are co-located with the app they cover; shared test setup lives under
`src/test`. No unused feature folders, services, or domain types have been
scaffolded.

## Implemented tooling

- `npm run dev`: Vite development server.
- `npm run build`: strict TypeScript check followed by Vite production build.
- `npm run preview`: local production-build preview.
- `npm run lint`: ESLint.
- `npm run typecheck`: strict TypeScript check.
- `npm test`: one-shot Vitest run using jsdom and React Testing Library.

## Decisions and future considerations

- Use the Vite client-rendered setup from the master specification; do not add
  a server or routing until a product need justifies it.
- Keep React state local until the shell needs shared state.
- Add provider adapters, validation, normalization, caching, and domain types
  only when a data integration is approved and in scope.
- Globe rendering remains out of scope for this phase; library and asset
  decisions require their own current maintenance, license, and performance
  review.
- See [DECISIONS.md](./DECISIONS.md) for stack compatibility evidence and
  alternatives.

## Verification

The actual test, lint, typecheck, build, and dev-server results are recorded
in the concise [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) and detailed
[PROGRESS.md](./PROGRESS.md).
