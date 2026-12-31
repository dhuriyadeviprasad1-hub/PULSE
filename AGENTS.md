# PULSE AI Agent Operating Contract

This contract is mandatory for AI coding agents working in this repository.
It supplements, and does not replace, the
[master specification](./PULSE_MASTER_SPEC.md).

## Required reading before every task

Before starting any implementation or documentation task, read these files
in order:

1. [PULSE_MASTER_SPEC.md](./PULSE_MASTER_SPEC.md)
2. [AGENTS.md](./AGENTS.md)
3. [docs/TASKS.md](./docs/TASKS.md)
4. [docs/PROGRESS.md](./docs/PROGRESS.md)

Read other documentation whenever it is relevant, including the
[README](./README.md), [architecture](./docs/ARCHITECTURE.md),
[decisions](./docs/DECISIONS.md), [data-source policy](./docs/DATA_SOURCES.md),
[design system](./docs/DESIGN_SYSTEM.md), and [testing guidance](./docs/TESTING.md).

## Document authority and conflicts

The authority order is:

1. [PULSE_MASTER_SPEC.md](./PULSE_MASTER_SPEC.md): highest authority for
   product requirements, scope, constraints, and acceptance criteria.
2. [AGENTS.md](./AGENTS.md): mandatory operating instructions for AI agents.
3. [docs/DECISIONS.md](./docs/DECISIONS.md): approved architectural and
   technical decisions.
4. Relevant technical documentation under [docs/](./docs/).
5. [docs/TASKS.md](./docs/TASKS.md) and [docs/PROGRESS.md](./docs/PROGRESS.md):
   execution plan and current implementation status.

If documents conflict, do not silently resolve or implement around the
conflict. Report the exact statements and files in conflict, explain the
requirements affected, and ask for clarification if the task depends on
resolving it. The master specification takes precedence. Do not modify it
without explicit authorization.

## Inspect before modifying

- Inspect the current repository tree, Git branch, and working-tree status
  before acting.
- Read relevant files and their dependencies before editing them.
- Treat current files and current Git state as evidence; do not rely on
  previous agent reports or assume a clean tree.
- Preserve unrelated user changes. Never reset, clean, or discard changes
  outside the task's scope.
- State material conflicts, risks, or assumptions before consequential
  changes.
- Before modifying code, state the intended changes and why they are
  necessary.

## Technical discipline

- **Desktop First. Mobile Later. implementation priority:** The master
  specification is authoritative. Prioritize desktop/laptop UI,
  globe quality, interactions, event exploration, and planned product
  functionality until the complete planned product is implemented on the
  laptop. Perform primary visual and functional verification on desktop.
  Defer comprehensive mobile testing, mobile-specific polish, and phone
  optimization to the dedicated later mobile phase.
- **Do not abandon mobile compatibility:** Keep responsive layouts and
  sensible breakpoints, touch-compatible controls where practical, keyboard
  accessibility, and shared-component architecture that can serve mobile
  without rebuilding the application. Do not introduce desktop-only
  assumptions into shared components. Do not spend disproportionate time on
  mobile layout optimization during ordinary feature development.
- **Mobile issue handling:** Record known mobile issues. Do not claim mobile
  picking or mobile compatibility is fully verified. Investigate and correct
  dedicated mobile issues only in the later dedicated mobile phase unless
  the same issue also affects desktop. Preserve existing desktop behavior.
- Respect the zero-cost requirement. Do not add paid services, APIs,
  subscriptions, billing requirements, or infrastructure.
- Before adopting dependencies or external providers, verify current official
  documentation, versions, compatibility, licensing, maintenance, usage
  terms, quotas, and security implications as applicable.
- Avoid unnecessary dependencies, speculative architecture, and premature
  abstractions.
- Never expose secrets or commit real API keys. Do not create example
  environment files unless the implementation actually requires environment
  variables.
- Never fabricate live data, test results, browser checks, or implementation
  status. Clearly label fixtures and assumptions.
- Keep provider parsing separate from UI behavior and validate untrusted
  external data as required by the master specification.

## Decisions

- Consult [docs/DECISIONS.md](./docs/DECISIONS.md) before changing established
  architecture or technical choices.
- Do not reverse approved decisions silently.
- When reconsideration is warranted, explain the evidence, alternatives,
  consequences, and recommendation; request approval when the decision
  exceeds the task's authority.
- Update the decision log when a decision is explicitly approved or a
  justified implementation decision is made within the agent's authority.

## Task completion and documentation

After each task:

- Update its status and evidence in [docs/TASKS.md](./docs/TASKS.md).
- Update [docs/PROGRESS.md](./docs/PROGRESS.md) with what changed, what works,
  what remains incomplete or broken, verification results, blockers, and the
  next task.
- Update other documentation affected by the work.
- Update [CHANGELOG.md](./CHANGELOG.md) when the change is a meaningful
  repository milestone.

Do not mark work complete because code was written or a UI exists. Completion
requires the task's acceptance criteria and relevant verification to pass.
Use the implementation status labels in the master specification.

## Verification and reporting

Run the relevant dependency/install checks, tests, lint, type checks,
production build, and manual/browser checks. Report exact commands and
observed results. Distinguish verified facts from assumptions and
recommendations.

Use this completion-report structure:

```text
TASK:
PHASE:
RESULT: COMPLETE / PARTIAL / BLOCKED

INSPECTED:
- Relevant files and systems inspected.

CHANGED:
- Files created, modified, or deleted and why.
- Documentation updated.

IMPLEMENTATION:
- What now works.
- Important technical decisions.

VERIFICATION:
- Exact commands run and outcomes, including test failures.
- Manual checks actually performed.

REMAINING:
- Known limitations, blockers, and outstanding work.

COST / SECURITY:
- Paid dependencies or services introduced (or confirm none).
- Secret exposure risks.
- Relevant provider terms, licenses, or security concerns.
```

Do not commit, push, change branches or remotes, or rewrite Git history unless
explicitly instructed.
