---
name: new-project-init
description: Initialize this reusable web basecode for a specific product. Use when creating a product from the base, choosing optional modules, establishing product identity, or restructuring the starter for a new project.
---

# Initialize a New Product

## Workflow

1. Stop before changing product-specific code.
2. Read `docs/NEW_PROJECT_CHECKLIST.md`, `docs/PROJECT_DECISIONS.md` if present, and the relevant architecture, environment, voice, security, API, auth, payment, media, PWA, admin, SEO, and deployment docs.
3. Extract decisions already answered; do not ask them again.
4. Present one concise decision matrix for all unresolved, relevant areas: product, UI, language, auth, organizations, payments, media, PWA, marketing, admin, analytics, SEO, legal, and enabled/disabled features. Show a recommended default and consequence where useful.
5. Obtain confirmation for choices that affect architecture, security, billing, data exposure, legal behavior, or scope. Label any low-risk assumption explicitly.
6. Write `docs/PROJECT_DECISIONS.md` with the confirmed decisions, design direction, enabled modules, server capabilities assumed, explicit exclusions, and unresolved blockers.
7. Map the decisions onto existing feature/config boundaries; remove or disable optional capabilities cleanly instead of leaving parallel implementations.
8. Only after the decision document exists, plan and implement product-specific work.
9. Invoke `update-docs` and `verify-changes` before handoff.

Do not invent backend capabilities, credentials, provider identifiers, legal terms, plan data, or brand identity.
