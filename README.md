# Web Base

Production-oriented Next.js frontend for a separate NestJS API. The browser presents
server-owned authentication, authorization, plans, entitlements, payments, media, and admin
state; it does not reproduce those decisions locally.

## Requirements

- Node.js 24 (see `.node-version` or `.nvmrc`)
- Corepack with the Yarn version pinned in `package.json`
- A NestJS API matching `openapi/openapi.json` for real integration work

```bash
corepack enable
yarn install --frozen-lockfile
Copy-Item .env.example .env # PowerShell
yarn api:sync
yarn dev
```

The web development server binds to `http://127.0.0.1:3000` and the API defaults to
`http://127.0.0.1:4000/api/v1`. `.env.example` defines the variable names for all
deployments and forks. Production requires Turnstile. Keep server secrets out of
`NEXT_PUBLIC_*` variables.

## Architecture

- Next.js App Router and Server Components by default
- Typed OpenAPI client generated at `src/lib/api/generated/schema.ts`
- Server-set `HttpOnly` session cookies and API-issued CSRF tokens for mutations
- TanStack Query for browser-owned server-state lifecycles
- Public-shell-only service worker caching; authenticated and payment routes bypass caches
- Feature folders under `src/features`, shared primitives under `src/components`

Read [Architecture](docs/ARCHITECTURE.md), [API integration](docs/API_INTEGRATION.md),
[Security](docs/SECURITY.md), and [Deployment](docs/DEPLOYMENT.md) before changing those
boundaries. A new product must complete the
[New Project Checklist](docs/NEW_PROJECT_CHECKLIST.md) before product-specific work begins.

## Commands

| Command                            | Purpose                                                      |
| ---------------------------------- | ------------------------------------------------------------ |
| `yarn dev`                         | Start local Next.js development                              |
| `yarn api:sync`                    | Generate TypeScript types from the configured OpenAPI schema |
| `yarn format:check`                | Check Prettier formatting                                    |
| `yarn lint`                        | Run ESLint with zero warnings allowed                        |
| `yarn typecheck`                   | Run strict TypeScript checks                                 |
| `yarn test`                        | Run Vitest unit and component tests                          |
| `yarn test:e2e --project=chromium` | Run critical Playwright flows against the local mock API     |
| `yarn build`                       | Create the production standalone build                       |
| `yarn security:deps`               | Audit direct and transitive npm dependencies                 |
| `yarn verify`                      | Run the full local verification sequence                     |

Playwright starts `tests/e2e/mock-server.mjs` automatically. The mock implements only the
committed contract paths needed by the critical flows and exercises credentialed CORS,
`HttpOnly` cookies, and CSRF headers. Provider acceptance, webhooks, real object storage,
email delivery, and production secrets still require the external services described in
`docs/`.
