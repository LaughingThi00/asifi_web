# Deployment

## Deployment model

Deploy `web` and the NestJS `server` as separate applications. The server remains the source of truth and owns credentials, database access, webhooks, GCS, authorization, payments, and business rules.

The web target must support Node.js 24.21 LTS and Next.js 16.3.5. Static-only hosting is insufficient for routes that require Server Components, dynamic metadata, cookie-aware rendering, or a same-origin API proxy.

## Build contract

```bash
corepack enable
yarn install --immutable
yarn api:sync
yarn verify
yarn build
```

Use Yarn 4.18.0 with the committed Yarn lockfile and node-modules linker. CI and production build from the same lockfile. Do not install with npm or pnpm.

Contract generation in CI should use a reviewed schema artifact or an immutable server build artifact. Do not make a reproducible web build depend on whatever schema a live production endpoint exposes at that moment.

## Required deployment inputs

Configure values documented in [ENVIRONMENT.md](./ENVIRONMENT.md). At minimum the deployment needs validated app environment, canonical web origin, API origin, and any public values for enabled browser providers.

Secrets such as provider API keys, webhook secrets, GCS credentials, database URLs, OAuth secrets, and signing keys belong to `server` or deployment tooling. They must not be configured as `NEXT_PUBLIC_` values.

## Web and server origin contract

Before release, align:

- canonical HTTPS origins
- cookie domain, path, Secure, HttpOnly, and SameSite behavior
- CORS allowlist and credential support when using separate origins
- CSRF endpoint and header names
- OAuth and payment callback allowlists
- public media application URLs and private media behavior
- trusted reverse-proxy headers

Prefer same-origin browser API paths when deployment topology permits it. If a Next.js rewrite or proxy is used, keep it transport-only and preserve status, cookies, Range headers, cache headers, and request IDs.

## Security headers and CSP

Apply centralized headers to all relevant routes. Production CSP must include only the enabled providers. Turnstile, Paddle, analytics, and Sentry each require reviewed script, frame, image, or connection origins.

Test CSP in the actual deployment because provider overlays and nonce behavior may differ from local development. Enable HSTS only after HTTPS and subdomain scope are correct.

## PWA deployment checks

- Serve the manifest and service worker from the intended origin and scope.
- Serve icons with correct content types and cache headers.
- Use HTTPS.
- Ensure service-worker responses are not permanently cached by an upstream CDN.
- Verify the offline fallback is public and contains no personalized content.
- Verify auth, admin, payments, mutations, and private media remain NetworkOnly.
- Test upgrade from the previous deployed worker, not only a clean install.

## Platform options

### Managed Next.js platform

Use the platform's supported Node runtime, encrypted environment management, build cache, preview isolation, and log redaction. Confirm previews use non-production APIs and provider accounts. Prevent preview URLs from being indexed.

### Container or Node host

Build once, run the production Next.js server as a non-root process where supported, expose a health endpoint, and put it behind an HTTPS reverse proxy. Set memory and request timeouts deliberately. Preserve streaming and Range behavior when proxying application media.

Do not bake secrets into the image. Inject runtime or platform values according to how Next.js embeds public configuration at build time.

## CI gates

Every pull request runs:

- immutable install
- generated-contract drift check
- lint
- typecheck
- unit and component tests
- production build
- appropriate Playwright tests
- dependency and security scanning

The protected production branch must not deploy with ignored TypeScript errors, skipped lint failures, or a mismatched generated API contract.

## Release sequence

1. Confirm `docs/PROJECT_DECISIONS.md` and environment configuration are current.
2. Deploy backward-compatible server contract changes first.
3. Deploy the verified web build.
4. Exercise login, logout, CSRF mutation, admin denial, payment entry, media access, and PWA update smoke tests.
5. Monitor error rate, latency, Web Vitals, CSP reports, payment status lag, and auth failures.
6. Remove old server fields only after all supported web versions no longer use them.

## Rollback

Keep the prior immutable web artifact and service-worker version available. A web rollback must remain compatible with the deployed server contract. Avoid destructive contract changes in the same release as a frontend dependency.

If a service worker causes a production incident, ship a valid replacement worker at the same URL that safely clears only application-owned caches and returns control to the network. Do not remove the worker URL while installed clients still request it.

## External setup checklist

- DNS and HTTPS certificate
- web and API production origins
- server CORS, cookie, and CSRF configuration
- OAuth callback URLs for enabled providers
- Turnstile site hostname and public site key
- Paddle client token, environment, server API secret, and webhook route
- Pay2S server credentials and webhook route
- server-side GCS identity, bucket, CORS if needed, and media policy
- Search Console verification and sitemap submission
- analytics consent and measurement configuration
- Sentry project, data scrubbing, and private source-map upload
- deployment secret manager and CI environment protection

## Post-deploy verification

- Public metadata uses the production canonical origin.
- Private routes are noindex and still require server authorization.
- Cookies are Secure and unavailable to browser JavaScript.
- No secrets appear in HTML, JavaScript bundles, source maps, or logs.
- Paddle and Pay2S status comes from the server after provider confirmation.
- Private media cannot be fetched by an unauthorized session.
- Install, standalone, offline fallback, and update behavior work on supported devices.
- Monitoring receives scrubbed diagnostics without sensitive payloads.
