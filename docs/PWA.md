# Progressive Web App

## Scope

The base is installable and can present a small safe offline shell. It uses a native service worker instead of Serwist because the required strategy is intentionally conservative.

PWA support must not turn authenticated data into offline storage. Authentication, admin, payments, mutations, and sensitive media remain network-dependent.

## Required assets and metadata

The manifest provides:

- product name and short name
- `start_url`
- `display: standalone`
- theme and background colors derived from project tokens
- 192 and 512 pixel icons
- a maskable 512 pixel icon with a safe zone
- purpose-specific screenshots only when a project supplies accurate assets

Icons, colors, and names are product decisions. Replace placeholders before deployment and keep Metadata API values consistent with the manifest.

## Registration and update lifecycle

Register `/sw.js` only in a secure context, including HTTPS or supported localhost development. Registration failure must not block the application.

Use a versioned cache name. When a new worker is waiting:

1. Show a short update action.
2. On acceptance, tell the worker to activate.
3. Reload once after `controllerchange`.
4. Remove obsolete owned caches during activation.

Do not delete caches belonging to unrelated applications on the origin. Do not force repeated reloads.

## Install experience

The reusable install control tracks:

- `beforeinstallprompt` availability
- `appinstalled`
- standalone display mode
- iOS standalone mode
- platform support and dismissal state

Use a compact label such as `Install app` or `Cài app`. Invoke the prompt only after a user action. If the browser does not expose a programmatic prompt, do not claim installation is available.

On iOS, show a short Safari-specific Share then Add to Home Screen instruction only when needed. Hide the install action when already running in standalone mode.

Dismissal is a harmless UI preference and may be stored locally. Do not repeatedly pressure the user after dismissal.

## Cache matrix

| Request class                               | Service-worker policy                          |
| ------------------------------------------- | ---------------------------------------------- |
| Hashed framework assets, fonts, icons       | Cache first with versioned names               |
| Public offline fallback document            | Precache                                       |
| Public anonymous pages                      | Network first only when explicitly allowlisted |
| Public catalog API                          | Network only by default                        |
| Auth and session endpoints                  | Network only                                   |
| Admin routes and API                        | Network only                                   |
| Payment routes and API                      | Network only                                   |
| Every non-GET request                       | Network only, never cached                     |
| Private or authorized media                 | Network only                                   |
| Requests with Authorization or CSRF headers | Network only                                   |
| Responses containing Set-Cookie             | Never cached                                   |

The worker must not cache tokens, cookies, personalized HTML, checkout state, account data, or opaque cross-origin responses by accident. Cache additions require an explicit threat and staleness review.

## Offline behavior

When a public navigation cannot reach the network, show a minimal offline page with a retry action. Never render stale authenticated content as if it were current. Product-specific offline write queues are disabled unless the project documents conflict handling, encryption, expiration, user separation, and server idempotency.

An installed application without network access may still open the offline shell. Features that need the server state this plainly.

## Push notifications

Push is optional and disabled until selected in `docs/PROJECT_DECISIONS.md`. Permission must follow a clear user action and explain the immediate benefit. The server owns subscriptions, notification authorization, payload minimization, and revocation.

Validate notification click targets as same-origin or allowlisted paths before opening or navigating a client.

## Testing

Test at least:

- manifest fields and icon availability
- secure-context registration behavior
- captured install prompt and user-triggered invocation
- iOS fallback instructions
- installed-state hiding
- update-ready and single-reload behavior
- offline fallback for allowlisted public navigation
- NetworkOnly behavior for auth, admin, payments, mutations, and private media
- cache cleanup limited to application-owned cache names

Lighthouse is a useful signal, but installation and cache-security behavior require browser tests and manual verification on Android and iOS.
