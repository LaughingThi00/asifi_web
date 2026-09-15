---
name: verify-changes
description: Validate changes in this web repository before handoff. Use after implementation, refactoring, dependency or configuration changes, generated-contract updates, or bug fixes.
---

# Verify Changes

## Workflow

1. Inspect the diff and map changed behavior to its risks. Preserve unrelated user changes.
2. Run `yarn verify` as the primary non-destructive quality gate.
3. If `verify` is unavailable or incomplete, run the applicable `yarn lint`, `yarn typecheck`, `yarn test`, `yarn build`, and targeted `yarn test:e2e` commands separately.
4. Run focused tests for changed behavior before broad suites. For UI changes, exercise mobile and desktop sizes plus keyboard/focus behavior.
5. Confirm generated API files were produced only by `yarn api:sync`, environment access uses the typed config layer, and no secret or browser-stored credential was introduced.
6. Check new client boundaries, caching, redirects, HTML rendering, payment/auth/media mutations, analytics payloads, and service-worker rules for security regressions.
7. Treat warnings, ignored lint errors, flaky tests, and unexplained snapshots as failures to investigate, not noise to suppress.
8. Fix in-scope failures and rerun the smallest proving command followed by the full applicable gate.
9. Report exact commands, pass/fail results, skipped checks with reasons, and any residual risk. Never claim a command ran when it did not.
