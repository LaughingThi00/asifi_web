---
name: add-auth-flow
description: Add or modify authentication and account-security UI backed by the separate NestJS server, including sign-in, sign-up, recovery, verification, OAuth, sessions, profile security, 2FA, or passkey flows.
---

# Add an Authentication Flow

## Workflow

1. Confirm the feature is enabled in `docs/PROJECT_DECISIONS.md` and locate the server endpoints in generated OpenAPI types. Synchronize the contract if needed.
2. Model the UI from server states and errors; do not implement authentication, authorization, or permission truth in the browser.
3. Use backend-set `HttpOnly` cookies with credentialed requests. Never persist access tokens, refresh tokens, session credentials, or sensitive CSRF material in browser storage, readable cookies, URLs, analytics, or logs.
4. Route every mutation through the shared CSRF layer. Obtain or refresh the token as defined by the server and refresh it after session changes.
5. Initiate OAuth through server routes and allow only validated return targets. Treat client route guards and permission checks as presentation convenience only.
6. Keep Server Components as the default; isolate form interactivity to small client boundaries. Add clear pending, retry, verification, expired-link, and safe error states.
7. Apply Turnstile only where configured, with expiry, reset, failure, test-key, and production-fail-safe behavior; never expose its secret.
8. Add focused tests for success, rejected credentials, CSRF failure, session expiry, redirect safety, logout, and protected/admin presentation behavior.
9. Update `docs/AUTH.md` and relevant environment/security docs, then run `verify-changes`.
