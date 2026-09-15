# Architecture

## Purpose

This repository is a reusable frontend base for multiple products. It renders public, authenticated, and administrative experiences. The separate NestJS `server` repository is the sole authority for authentication, authorization, permissions, plans, entitlements, action prices, payments, media access, and business validation.

The browser is never a trust boundary. A hidden button, decoded claim, cached response, or frontend calculation cannot authorize an operation.

## Runtime topology

```text
Browser
  -> Next.js App Router
      -> Server Components for initial reads and metadata
      -> Client Components for interaction only
      -> typed API client
          -> NestJS server
              -> identity, policy, billing, media, data, and integrations
```

The Next.js application may proxy requests to the server for same-origin deployment and cookie handling. A proxy does not become a business service. It forwards an already defined server contract and must not add competing authorization or pricing logic.

## Source organization

```text
src/
  app/          routes, layouts, metadata, error and loading boundaries
  components/   cross-feature UI primitives and composed shared UI
  features/     domain-facing UI, hooks, schemas, and view models
  lib/          API transport, generated contracts, security, providers
  hooks/        truly cross-feature hooks
  config/       validated environment and feature configuration
  styles/       tokens and global styles
  types/        frontend-only shared types
```

Route groups separate concerns without changing URLs:

- `(marketing)` for public discovery and legal content
- `(auth)` for sign-in and account recovery
- `(app)` for authenticated product routes
- `admin` for protected operations

Keep feature-specific UI inside its feature. Promote code to `components`, `hooks`, or `lib` only after it has a real cross-feature responsibility. Do not create wrappers that merely rename a library API.

## Rendering model

- Use Server Components by default.
- Put `use client` at the smallest interactive leaf.
- Fetch initial public or user-scoped data on the server when cookie forwarding and cache policy are explicit.
- Use TanStack Query for interactive client state, polling, invalidation, and mutation workflows.
- Do not prefetch large authenticated collections.
- Paginate or virtualize high-volume lists, especially admin tables.
- Treat Next.js caches and TanStack Query caches as performance tools, never authorization stores.
- Mark user-specific, admin, payment, and sensitive media reads as private and non-shared.

## Contract boundary

The OpenAPI document published by `server` produces generated TypeScript types. The transport layer uses `openapi-fetch`. Client hooks and Server Components consume that typed transport. Generated files are read-only and are never hand-edited.

```text
server OpenAPI document
  -> yarn api:sync
  -> generated schema types
  -> typed transport
  -> feature query and mutation functions
  -> UI
```

See [API_INTEGRATION.md](./API_INTEGRATION.md).

## State ownership

| State                         | Owner     | Frontend treatment                                        |
| ----------------------------- | --------- | --------------------------------------------------------- |
| Session and identity          | Server    | HttpOnly cookie plus current-session endpoint             |
| Authorization and permissions | Server    | Render hints only, enforce every request on server        |
| Plans, entitlements, quotas   | Server    | Central presentation selectors over server data           |
| Payment status                | Server    | Poll or refresh authoritative status                      |
| Media identity and access     | Server    | Use `mediaId` and application API URLs                    |
| Filters and navigation        | URL       | Serializable, shareable, back-button friendly             |
| Harmless preferences          | Browser   | Theme, density, or dismissed UI hints only                |
| Remote resource state         | API cache | TanStack Query with scoped keys and explicit invalidation |

Frontend helpers such as `canUse`, `getLimit`, `getRemaining`, and `getActionCost` only format server-provided values. They must not reproduce policy rules.

## Feature configuration

Optional capabilities are controlled centrally. Examples include organizations, billing providers, multilingual routes, PWA installation, blog, changelog, notifications, passkeys, and 2FA. Route visibility, navigation, and provider setup read the same validated feature configuration.

Disabling a feature removes its entry points and client bundle where practical. It does not loosen server enforcement. Product-specific feature decisions must first be recorded in `docs/PROJECT_DECISIONS.md` through [NEW_PROJECT_CHECKLIST.md](./NEW_PROJECT_CHECKLIST.md).

## Provider boundaries

Adapters are appropriate where the product can select a provider or where security and consistency require one:

- analytics and error monitoring
- Paddle and Pay2S presentation flows
- Turnstile widget lifecycle
- media presentation and upload transport
- localization

Provider adapters expose frontend capabilities, not secrets or server operations. Payment reconciliation, Turnstile verification, mail delivery, storage credentials, and webhook processing stay in `server`.

## Error handling

- Normalize transport failures into a small typed error shape without discarding server request IDs.
- Show actionable, non-blaming messages.
- Keep technical details out of user-visible copy.
- Use route error boundaries for rendering failures and local error states for recoverable actions.
- Do not log tokens, cookies, full payment payloads, sensitive form values, or private media URLs.
- Retrying mutations requires an idempotency strategy defined by the server.

## Architecture invariants

Every change must preserve these rules:

1. `server` remains the only business authority.
2. Credentials never enter browser storage.
3. API DTOs come from OpenAPI, not manual duplication.
4. Browser-exposed configuration contains no secrets.
5. Public and private media use distinct safe paths.
6. Redirect targets are validated against an allowlist or same-origin policy.
7. Service-worker caches exclude authenticated, admin, payment, mutation, and token-bearing traffic.
8. Server Components are the default and client boundaries remain narrow.
9. Product design is established before product pages are built.
10. Tests cover each critical integration boundary.
