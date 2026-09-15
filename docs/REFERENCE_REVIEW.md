# Reference Review

## Method and licensing

This review uses public Supastarter documentation and local inspection of the two supplied repositories. It extracts concepts, not source code.

No license file was found in `ref/lou/lou_web` or `ref/tvl/timvanglai_web`. Their code must not be copied into this base. Ideas may be independently reimplemented. Supastarter is a commercial product, so only its public documentation and published capability descriptions were reviewed.

## Decision table

| Source repository                | Adopt                                                                                                                                                                                                                                                                                                              | Adapt                                                                                                                                                                                                                                                                                            | Reject                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Reason                                                                                                                                                                                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supastarter public documentation | Agent-readable architecture, workflow skills, modular SaaS capabilities, typed API concepts, complete auth and billing flows, optional organizations, i18n, admin, notifications, analytics, monitoring, testing, and deployment documentation                                                                     | Keep the workflow completeness, but place all trusted backend behavior in the separate NestJS `server`; use generated OpenAPI types instead of a shared monorepo data layer; support Paddle and Pay2S rather than assuming its providers                                                         | Proprietary code, visual identity, marketing copy, provider-specific implementation, or assumptions that backend and frontend share one codebase                                                                                                                                                                                                                                                                                                                     | The public material demonstrates valuable coverage and workflow discipline, but does not grant permission to reproduce commercial source. Sources: [Supastarter](https://supastarter.dev/) and [Supastarter Next.js docs](https://supastarter.dev/docs/nextjs) |
| `ref/lou/lou_web`                | Clear small feature layout, named public route configuration, Next Metadata routes for manifest, robots, and sitemap, typed API error concept, Turnstile expiry and error callbacks, same-origin return URL check, and payment result polling from the backend                                                     | Rebuild its concise public experience, legal-page structure, checkout boundary, and status-specific UI using generated contracts, typed config, CSRF, credentials, centralized tokens, full tests, and the base feature architecture                                                             | Any source copying because no license exists; manual DTO types; scattered `process.env`; a development captcha bypass when a site key is absent; sessionStorage payment tokens; hardcoded pricing, limits, domain, legal, or payment values; incomplete PWA icons and no service-worker lifecycle; npm lockfile; absent auth, admin, i18n, tests, and CI foundations                                                                                                 | It is a useful example of a focused Next.js product and calm state-specific UI, but it is product-bound and lacks the security, contract, and operational depth required by a reusable base                                                                    |
| `ref/tvl/timvanglai_web`         | Broad real-product coverage, URL-backed browse and admin filters, filter drafts, pagination behavior, explicit PWA install-state handling, iOS guidance, service-worker registration, compact mobile controls, responsive admin shell, moderation surfaces, media workflows, and detailed loading and empty states | Reimplement these concepts as smaller feature modules; use TanStack Query for remote state; validate URL schemas; retain only harmless local preferences; use a native conservative service worker; select admin modules centrally; keep mobile patterns but restyle them from product decisions | Any source copying because no license exists; `ignoreBuildErrors`; global unoptimized images; giant manual `api-client.ts` and DTO duplication; browser in-memory access JWT plus decoded claims for UI auth; `NEXT_PUBLIC_API_ENCRYPT_SECRET` and client response crypto; direct GCS or public media URL construction; scattered env and config access; hardcoded payment packages, ratios, prices, or timeouts; absent tests and CI; mixed pnpm and Yarn lockfiles | Its feature breadth exposes valuable product edge cases, but the implementation concentrates responsibilities and includes security and quality shortcuts that the base must explicitly prevent                                                                |

## Supastarter concepts retained

The public site describes an agent-oriented codebase with AGENTS.md and skills, modular auth, billing, organizations, i18n, OpenAPI, admin, storage, notifications, analytics, monitoring, onboarding, Playwright, CI, and deployment support. Those concepts influenced the breadth and documentation discipline of this base. The implementation is original and follows this repository's separate-server authority model.

## `ref/lou/lou_web` findings

### Adopt or adapt

- A focused `src/app`, `src/components`, `src/config`, `src/lib`, and `src/types` split is easy to navigate at small scale.
- Metadata routes demonstrate that SEO and install metadata should be code-reviewed rather than forgotten static files.
- Payment result states distinguish processing, paid, failed, and refunded outcomes and poll the backend instead of trusting only a redirect.
- The Paddle return target checks same-origin before use.
- Turnstile integration handles token expiry and widget failure.
- Its strongest visual lesson is product-specific art direction instead of a generic starter appearance.

### Reject

- API response types are handwritten beside a manual Fetch wrapper rather than generated from OpenAPI.
- Public environment access and hardcoded product configuration are scattered.
- Missing Turnstile configuration produces a bypass token. Production must fail closed instead.
- A payment status token can enter the query string or sessionStorage. Sensitive payment/session artifacts need a server-managed design.
- Price, limit, legal, domain, and provider assumptions are compiled into frontend source.
- The manifest has only an ICO and there is no complete install, offline, or update foundation.
- There are no meaningful tests, E2E suite, or CI gates.

## `ref/tvl/timvanglai_web` findings

### Adopt or adapt

- Feature breadth covers auth, profiles, payments, media, notifications, public discovery, moderation, and operational admin needs.
- URL-owned browse state supports sharing, refresh, back navigation, filter drafts, and page reset when filters change.
- Install handling captures `beforeinstallprompt`, detects standalone mode, records harmless dismissal state, and provides an iOS fallback.
- Admin navigation, badge counts, table footers, compact toolbars, and responsive layouts provide useful density patterns.
- Mobile-specific map, filter, action, media, and form components recognize that mobile needs different composition.

### Reject

- `typescript.ignoreBuildErrors` lets unsafe code ship.
- `images.unoptimized: true` disables image optimization globally rather than choosing safe behavior per media class.
- A multi-thousand-line manual API client duplicates DTOs and mixes transport, auth refresh, crypto, business operations, and types.
- Access JWTs live in browser memory and decoded claims influence UI auth. This still exposes bearer credentials to XSS and cannot establish authorization truth.
- Client AES response decryption depends on `NEXT_PUBLIC_API_ENCRYPT_SECRET`, which is public by definition and adds no trusted confidentiality boundary.
- Direct public GCS base URLs and storage keys leak backend storage concerns into UI code.
- Environment reads, defaults, API paths, payment packages, conversion rules, pricing, and timeouts are distributed across source files.
- Payment package and VIP calculations duplicate server business authority.
- No test suite or CI workflow protects the broad surface.
- Both `pnpm-lock.yaml` and `yarn.lock` exist, making dependency resolution ambiguous.
- The service worker notification click path accepts broad HTTP targets. This base validates same-origin or explicit allowlisted destinations.

## Resulting base decisions

1. Use generated OpenAPI types and a small typed transport.
2. Use HttpOnly cookie sessions and memory-only CSRF integration, not browser bearer tokens.
3. Centralize validated environment and feature configuration.
4. Keep payment, entitlement, action pricing, and media authority on `server`.
5. Keep URL-backed list state and compact responsive admin patterns.
6. Use a native conservative PWA worker with explicit cache exclusions.
7. Require strict typecheck, tests, build, and CI.
8. Require product decisions before applying a brand or enabling optional modules.
