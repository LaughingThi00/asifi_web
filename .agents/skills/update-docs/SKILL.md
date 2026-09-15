---
name: update-docs
description: Update this web repository's operational documentation after changes to architecture, configuration, API contracts, auth, payments, media, PWA, admin, security, SEO/analytics, deployment, or product decisions.
---

# Update Documentation

## Workflow

1. Identify behavior, contracts, setup, and decisions changed by the implementation; read the existing canonical docs before editing.
2. Update the narrowest authoritative document instead of repeating the same guidance across files. Link between docs when useful.
3. Record architecture boundaries and trade-offs in `docs/ARCHITECTURE.md`; exact resolved dependency versions and purpose in `docs/TECH_STACK.md`; config names, validation, defaults, and exposure in `docs/ENVIRONMENT.md`.
4. Document API sync inputs and `yarn api:sync` in `docs/API_INTEGRATION.md`. Never paste generated types or secrets into docs.
5. Update the relevant domain doc for auth, payments, media, PWA, admin, security, SEO/analytics, or deployment, including server ownership and external setup.
6. Change `docs/PROJECT_DECISIONS.md` only for user-confirmed product decisions. Keep `docs/NEW_PROJECT_CHECKLIST.md` generic and reusable.
7. Include commands that actually exist, safe example values, required external setup, and failure/recovery behavior. Use placeholders for credentials and identifiers.
8. Remove stale claims and verify links, filenames, environment names, and scripts against the repository.
9. Run the applicable documentation or full verification checks and report any intentionally undocumented external detail.
