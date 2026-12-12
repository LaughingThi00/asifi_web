# Authentication and Account Security

## Authority model

The NestJS `server` owns authentication, sessions, OAuth, permissions, roles, organization membership, account security, and account deletion policy. The web application collects input, calls the server, and renders the returned state.

Authentication credentials are backend-set Secure, HttpOnly cookies. The frontend must never save access tokens, refresh tokens, session credentials, OAuth codes, or CSRF tokens in localStorage, sessionStorage, or IndexedDB.

Do not decode a JWT in the browser to decide who a user is or what they may do.

## Supported UI flows

The base UI provides boundaries for:

- sign in and sign up
- logout
- forgot and reset password
- email verification and resend
- server-initiated OAuth
- profile and password change
- active session management
- account deletion with explicit consequences
- optional passkey and 2FA enrollment
- optional organizations, invitations, and team roles

Projects enable only the methods selected in `docs/PROJECT_DECISIONS.md`.

## Session bootstrap

1. Request the server's current-session endpoint with credentials included.
2. Treat the response as the current UI identity snapshot.
3. Render authenticated navigation and convenience controls from that snapshot.
4. Revalidate after login, logout, organization switch, security changes, or `401` responses.
5. Clear user-scoped TanStack Query data when identity changes.

A loading session is distinct from an anonymous session. Avoid briefly rendering protected content while session state is unknown.

Route protection in Next.js improves navigation and rendering, but the server must authorize every protected API request. Hiding an admin route, checking a role in a layout, or disabling a button is not security.

## Cookie contract

The web and server deployment must agree on:

- HTTPS and the Secure flag
- HttpOnly credentials
- cookie domain and path
- SameSite behavior
- CORS allowlist and credential support when origins differ
- session expiration and rotation
- logout invalidation

Do not expose session cookies to JavaScript. Never log Cookie or Set-Cookie headers.

## CSRF lifecycle

The frontend obtains the server-issued CSRF token, retains it in memory where practical, and sends it in the required header on mutating requests. Refresh the token after session changes or a server-declared CSRF failure.

Login, logout, password changes, account deletion, organization changes, payment creation, and media mutations are CSRF-sensitive unless the server contract explicitly provides an equivalent defense.

## Password and verification flows

- Submit credentials only to the server over HTTPS.
- Do not trim or transform passwords unless the server contract requires it.
- Generic recovery responses should not disclose whether an account exists.
- Reset and verification tokens are short-lived server artifacts. Remove them from visible URLs after consumption when possible.
- Password managers and paste must work.
- Errors identify the failed action and a safe next step without revealing account existence or server internals.

## OAuth

OAuth begins at a server route. The frontend may supply a validated return path, never an arbitrary external URL. Allow only same-origin relative paths or server-approved destinations.

The server creates and verifies state, nonce, PKCE material where applicable, callback parameters, and provider tokens. The frontend never handles provider client secrets and never treats a callback query string as proof of authentication.

## Turnstile

The reusable widget supports action names such as `signup`, `login`, `forgot_password`, `contact`, and project-specific sensitive anonymous actions.

The frontend:

- renders with the public site key
- returns a short-lived token to the form
- clears expired or failed tokens
- supports widget reset and network error states
- prevents submission while a required token is absent

The server validates the token through Siteverify, checks hostname and action, and rejects reuse across server replicas. Production requires a registered widget. Local development may disable the widget explicitly. Use a registered development widget to exercise live hostname and action checks.

## Permissions and entitlements

UI checks are presentation conveniences only:

```ts
canUse(feature);
getLimit(feature);
getRemaining(feature);
getActionCost(actionKey);
```

All values come from the server's current session or entitlement response. Do not hardcode role matrices, plan names, feature limits, credit prices, or action costs across components.

## Account deletion

The confirmation names the account or workspace affected, explains data and billing consequences, and requires deliberate confirmation. The server reauthorizes the action, applies its retention policy, revokes sessions, and handles active billing. A frontend success state appears only after server confirmation.

## Tests

Critical coverage includes:

- sign in and sign up success and validation failures
- recovery request and reset-token states
- email verification states
- session expiration and logout
- authenticated route rendering
- non-admin and anonymous admin access
- CSRF refresh and rejection
- rejected external return URLs
- Turnstile expiry, failure, and required-token behavior
- account deletion confirmation consequences
