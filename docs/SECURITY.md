# Frontend Security

## Security model

The browser, Next.js UI checks, and client caches are untrusted. The separate NestJS server owns all authentication, authorization, permissions, business validation, payment status, media authorization, and security decisions.

Frontend security reduces attack surface and prevents accidental exposure. It never replaces server enforcement.

## Credentials and secrets

- Session credentials stay in Secure, HttpOnly cookies set by the server.
- Never store access tokens, refresh tokens, session credentials, OAuth codes, or CSRF tokens in localStorage, sessionStorage, or IndexedDB.
- Never decode browser JWT claims as authorization truth.
- Only deliberately public values use `NEXT_PUBLIC_`.
- Never expose signing keys, provider secrets, webhook secrets, database URLs, Redis URLs, GCS credentials, or encryption keys.
- A secret embedded in browser code is public. Do not use `NEXT_PUBLIC_API_ENCRYPT_SECRET` or client response encryption as a security control.
- Do not log cookies, tokens, full headers, passwords, reset links, payment payloads, private media URLs, or sensitive form values.

## Authentication, cookies, and CSRF

All credentialed requests use the agreed credential mode. Mutations send the server-issued CSRF token in the required header. Keep that token in memory where practical and refresh it after session changes.

The deployment must align HTTPS, Secure, HttpOnly, SameSite, domain, path, CORS, and credential settings. State-changing GET endpoints are not acceptable. Logout and account deletion require server-side invalidation.

## Security headers

Configure headers centrally and test the production response:

- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin` or a stricter project choice
- a minimal `Permissions-Policy`
- `frame-ancestors` through CSP, normally `'none'`
- `X-Frame-Options` as legacy defense when compatible
- HSTS only on a correctly configured production HTTPS host

Start CSP with a deny-by-default posture. Use nonces for executable scripts where practical. Restrict `base-uri`, `object-src`, `form-action`, scripts, styles, images, fonts, connections, workers, and frames. Add the minimum documented hosts required by enabled providers such as Turnstile, Paddle, analytics, and Sentry.

Do not add broad wildcards or permanent `unsafe-eval` to fix a provider integration. Document any unavoidable exception and scope it by environment. Report-only mode is useful during rollout, not a permanent substitute for enforcement.

## XSS and unsafe content

- Prefer React text rendering and native semantics.
- Do not use `dangerouslySetInnerHTML` for ordinary content.
- When rich HTML is a product requirement, sanitize with a maintained allowlist and test malicious payloads.
- Do not trust server-returned HTML merely because it came from the application API.
- Treat uploaded SVG, HTML, and active documents as hostile content.
- Avoid building script, style, or HTML strings from user input.
- Ensure analytics and error reports cannot capture sensitive fields.

## URL and navigation safety

- Accept return paths as normalized same-origin relative URLs by default.
- Allow external destinations only through an explicit scheme and host allowlist.
- Reject `javascript:`, `data:`, credential-bearing, malformed, and control-character URLs.
- The server validates OAuth callbacks and state.
- Notification, deep-link, and payment redirects use the same safe navigation helper.
- Add `rel="noopener noreferrer"` where an external target needs a new browsing context.

## Clickjacking and third-party frames

Use `frame-ancestors` to block embedding the application. Allow outgoing provider frames through narrowly scoped `frame-src` rules only where needed. A provider overlay does not justify allowing other sites to frame the app.

## Payments

Only public Paddle client configuration reaches the browser. Pay2S secrets and all webhook credentials stay on the server. Final status comes from the server after provider reconciliation. Prices, discounts, plans, entitlements, and action costs are never authoritative client constants.

## Media and uploads

The browser uses `mediaId` and application API content paths. It never constructs direct GCS URLs or holds GCS credentials. The server validates file type, size, content, ownership, and visibility. Private media is not routed through a shared optimization or service-worker cache.

Serve active formats with safe content type and disposition. Use an isolated origin for untrusted active content when the product requires it.

## Service worker

The service worker never caches:

- non-GET requests
- authentication or session endpoints
- admin or payment traffic
- requests carrying authorization or CSRF headers
- private media
- responses containing Set-Cookie
- tokens or personalized HTML

Offline writes require a separate documented security and conflict model.

## Data minimization

Keep browser state, analytics, error events, and logs limited to what the UI needs. Redact user input and identifiers where possible. Do not put sensitive data into URL query strings, query keys, DOM data attributes, or client-visible source maps.

Reset and email verification routes send `Referrer-Policy: no-referrer` and request private, non-cacheable responses. The monitoring adapter strips request headers, query strings, cookies, bodies, and breadcrumb payloads before export. Keep secrets out of error messages and custom telemetry.

Upload source maps privately to the monitoring provider and remove them from public deployment output when supported.

## Dependency and release checks

- Use a single immutable Yarn lockfile.
- Run `yarn verify`, `yarn build`, and `yarn security:deps` before release.
- Review dependency updates and audit results.
- Review lifecycle scripts and new transitive dependencies.
- Keep secrets in the deployment platform.
- Do not use ignored TypeScript errors or disabled lint rules as a release strategy.

## Release checklist

- No secrets or private endpoints appear in browser bundles.
- CSP works with only the enabled providers.
- Cookies, CORS, CSRF, and HTTPS settings agree with `server`.
- Auth, admin, payment, and private media responses are not publicly cached.
- Redirect and URL validation tests pass.
- Rich content and uploaded active formats are handled safely.
- Source maps and monitoring payloads are scrubbed.
- `yarn verify` and the critical Playwright suite pass.
- Security-sensitive decisions are reflected in docs and threat-focused tests.
