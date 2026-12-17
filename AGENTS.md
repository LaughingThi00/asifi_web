# Web Repository Instructions

These rules apply to the entire `web` repository. Follow the closest nested `AGENTS.md` as well, if one exists.

## Product initialization gate

Before writing any product-specific code:

1. Read `docs/NEW_PROJECT_CHECKLIST.md` in full and inspect existing docs and configuration.
2. Do not ask for decisions already recorded in the repository.
3. Present the user with a concise decision matrix covering every still-relevant checklist area, including product, UI, language, auth, organizations, payments, media, PWA, marketing, admin, analytics, SEO, legal, and enabled/disabled features.
4. Confirm material choices; do not silently invent decisions that change architecture, security, billing, or product scope.
5. Write the confirmed choices and explicit assumptions to `docs/PROJECT_DECISIONS.md`.
6. Only then restructure the base or add product-specific behavior.

Use `.agents/skills/new-project-init/SKILL.md` for this workflow.

## Authority boundary

The separate NestJS `server` is the source of truth for authentication, authorization, permissions, plans, entitlements, action pricing, payment state and webhooks, media authorization, GCS, business validation, and every security decision. The web may render server results and offer presentation helpers, but it must not duplicate or weaken those rules. Route hiding, disabled controls, decoded claims, and cached client data are never authorization.

Do not call GCS or secret-bearing provider APIs from the browser. Do not construct storage URLs. Payments, media mutations, and privileged operations go through server endpoints.

## API, auth, and configuration

- Treat server OpenAPI as the contract. Run `yarn api:sync`; consume the generated types through the established typed client. Never hand-edit generated files or recreate NestJS DTOs locally.
- Use backend-set `HttpOnly` cookies for credentials and the correct credential mode. Never store access tokens, refresh tokens, or session credentials in `localStorage`, `sessionStorage`, IndexedDB, client-readable cookies, URLs, or logs.
- Obtain CSRF tokens through the server integration, keep them in memory where practical, attach them to mutations, and refresh them when the session changes. Initiate OAuth through server routes.
- Access application environment variables through the typed config layer. Use this repository's `.env.example` as the naming contract in every fork and deployment. Update the example, readers, and docs together when a key changes. Keep `NODE_ENV` to `development`, `production`, or `test`. Use `NEXT_PUBLIC_APP_ENV` for the web deployment label. Only intentionally public values may use `NEXT_PUBLIC_*`. Never expose secrets to browser bundles or source maps.
- Validate redirects and external URLs, avoid unsafe HTML, and preserve centralized security headers and conservative service-worker caching. Never cache tokens, authenticated mutations, admin/payment responses, or `Set-Cookie` responses.

## Frontend architecture

- Use Next.js App Router and Server Components by default. Add the smallest possible Client Component boundary only for real browser interactivity.
- Colocate routes, components, hooks, tests, and adapters with their feature. Promote code to shared layers only after genuine cross-feature reuse.
- Prefer established primitives and patterns. Do not introduce a second router, API client, state system, form system, component kit, styling system, i18n framework, test runner, or config path without an approved architectural reason documented in `docs/ARCHITECTURE.md`.
- Avoid wrappers that add no project behavior, security, consistency, provider boundary, or testability.

## Shared UI, notifications, brand, and SEO

- Reuse the global Toast API in `src/components/ui/toast.tsx`; do not add another toast package or feature-specific toast styling.
- Reuse `Selection` in `src/components/ui/selection.tsx`; do not add another select/combobox library without a documented concrete requirement.
- Shared primitives own accessibility, behavior, and state handling. Product features still own their visual language and business-specific composition.
- Read identity, asset paths, canonical origin, theme colors, and support contacts from `siteConfig`; do not scatter brand or logo constants.
- Use the existing Next.js Metadata API helpers, robots, sitemap, and typed JSON-LD infrastructure. Do not create a browser-side SEO layer or arbitrary `<head>` management.
- Keep notification transport separated: REST handles load/mutation/recovery, SSE handles one-way in-app realtime, and standards-based Web Push handles background OS delivery. Do not add WebSocket or Firebase solely for notifications.
- NestJS remains authoritative for notification creation, preferences, email/Push delivery, templates, retries, permissions, and unread truth. The frontend does not send production email or Push itself.
- Reuse shared loading, empty, error, pending, confirmation, dialog, and drawer patterns. Avoid generic AI-looking illustrated states and excessive confirmation/toast noise.
- Review `docs/UI_COMPONENTS.md`, `docs/NOTIFICATIONS.md`, `docs/WEB_PUSH.md`, `docs/BRANDING.md`, and `docs/SEO.md` before changing these systems.

## Product quality

- Preserve the product's recorded art direction and token system. Avoid generic AI-SaaS styling, decorative clutter, cards-within-cards, gratuitous gradients, oversized radii, filler copy, and needless controls.
- Write concise, direct, context-aware copy. Errors say what happened and what to do next; destructive confirmations identify the exact consequence.
- Design mobile, tablet, and desktop deliberately. Support safe areas, touch targets, keyboard use, focus visibility, responsive overlays and data views, reduced motion, and no hover-only interactions.
- Target WCAG AA. Keep native semantics, labels, error associations, contrast, focus management, and accessible names for icon-only controls.

## Completion rules

- Add or update focused unit/component tests and integration/E2E coverage proportional to risk, especially for auth, admin authorization presentation, payments, media, and PWA behavior.
- Update the relevant operational docs whenever contracts, configuration, architecture, security, or user-visible behavior changes. Do not add filler or duplicate documentation.
- Run `yarn verify` before handoff. If unavailable, run the applicable lint, typecheck, tests, build, and targeted E2E commands and report exactly what ran.
- Do not initialize a nested Git repository, change remotes, commit, or push unless the user explicitly asks.

Project workflows live in `.agents/skills/`: `new-project-init`, `ui-review`, `api-contract-sync`, `add-auth-flow`, `add-payment-ui`, `add-plan`, `verify-changes`, and `update-docs`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
