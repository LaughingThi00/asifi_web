# Environment and Configuration

Set `NEXT_PUBLIC_SUPPORT_EMAIL` to the public admin address and optionally `NEXT_PUBLIC_ADMIN_CONTACT_URL` to a public HTTPS contact page. Set the destination for queued form mail separately with server-side `SUPPORT_EMAIL`. Use the same hostname for web and API in local development.

## Rules

- `NODE_ENV` uses only `development`, `production`, or `test`.
- `NEXT_PUBLIC_APP_ENV` is the web deployment label. Use `local`, `development`, `staging`, `production`, or `test`. Match its value to `APP_ENV` in the sibling server.
- Browser-visible variables must use the `NEXT_PUBLIC_` prefix.
- A `NEXT_PUBLIC_` value is public, even when read in a Server Component.
- Application code reads validated values from `src/config/config.ts`. Scattered `process.env` access is not allowed.
- Start forks and deployments from this repository's `.env.example`. Keep the same names across environments. For local development, copy it to `.env`. For hosted environments, configure the values in the platform. Actual secrets never enter Git.
- Configuration validation fails early with a useful error. Production must not silently fall back to localhost or disable a security control.

## Supported variables

| Variable                               | Visibility       | Required when            | Meaning                                                 |
| -------------------------------------- | ---------------- | ------------------------ | ------------------------------------------------------- |
| `OPENAPI_SCHEMA_URL`                   | Tooling/server   | Remote API sync          | NestJS OpenAPI document URL                             |
| `OPENAPI_SCHEMA_FILE`                  | Tooling/server   | Local API sync           | Local schema path, used instead of URL                  |
| `OPENAPI_BASE_PATH`                    | Tooling/server   | API contract sync        | Prefix stripped from NestJS paths; normally `/api/v1`   |
| `NEXT_PUBLIC_APP_URL`                  | Browser          | Always                   | Canonical public web origin                             |
| `NEXT_PUBLIC_API_URL`                  | Browser          | Always                   | Public application API origin or same-origin base       |
| `NEXT_PUBLIC_APP_ENV`                  | Browser          | Always                   | Public environment label for safe UI/provider selection |
| `NEXT_PUBLIC_TURNSTILE_ENABLED`        | Browser          | Always                   | Explicit `true` or `false` feature switch               |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`       | Browser          | Turnstile enabled        | Public Cloudflare widget key                            |
| `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED`     | Browser          | Always                   | Shows the server-initiated Google login option          |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`      | Browser          | Paddle enabled           | Public Paddle client token                              |
| `NEXT_PUBLIC_PADDLE_ENVIRONMENT`       | Browser          | Paddle enabled           | `sandbox` or `production`                               |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Browser metadata | Search Console enabled   | Public verification token                               |
| `NEXT_PUBLIC_GA_ID`                    | Browser          | Google Analytics enabled | Public measurement ID                                   |
| `NEXT_PUBLIC_SENTRY_DSN`               | Browser          | Browser Sentry enabled   | Public DSN, subject to event scrubbing                  |

The implementation may add provider-neutral feature flags, locale configuration, or server-only build variables. Add every variable to the typed schema, `.env.example`, and this document in the same change.

## Forbidden frontend variables

Never place these values in this repository or any `NEXT_PUBLIC_` variable:

- Paddle API secret or webhook secret
- Pay2S secret, signature key, or webhook token
- Turnstile secret
- GCS service account, bucket credential, signed URL key, or object credential
- JWT signing or encryption secrets
- client response encryption secrets
- MongoDB connection strings
- Redis connection strings
- mail provider secrets
- OAuth client secrets
- Sentry auth tokens

Browser-side encryption with a public secret does not create confidentiality. Do not introduce `NEXT_PUBLIC_API_ENCRYPT_SECRET` or equivalent response crypto.

## Typed access

`src/config/config.ts` must:

1. Parse the complete supported environment shape with Zod.
2. Validate origins and URLs, not just arbitrary strings.
3. Validate enumerations such as `NEXT_PUBLIC_APP_ENV` and Paddle environment.
4. Distinguish required core values from values required only when a feature is enabled.
5. Export immutable, named configuration objects.
6. Avoid returning server-only values from modules imported by Client Components.

Feature configuration is separate from secrets. For example, `payments.paddle.enabled` can be a typed product decision while the browser token remains an environment value.

## Environment matrix

| Context            | `NODE_ENV`                    | `NEXT_PUBLIC_APP_ENV` | Provider behavior                                       |
| ------------------ | ----------------------------- | --------------------- | ------------------------------------------------------- |
| Local developer    | `development`                 | `local`               | Local API, Turnstile disabled by default                |
| Shared development | `production` or `development` | `development`         | Hosted test API and sandbox providers                   |
| Staging            | `production`                  | `staging`             | Production build, sandbox or isolated provider accounts |
| Production         | `production`                  | `production`          | HTTPS, production providers, strict validation          |
| Automated tests    | `test`                        | `test`                | Deterministic mocks or test services                    |

Set `NEXT_PUBLIC_APP_ENV` explicitly for the deployment stage. A production-optimized staging build is valid.

## Local setup

1. Copy `.env.example` to the ignored `.env` file.
2. Set the web and API origins.
3. Choose either `OPENAPI_SCHEMA_URL` or `OPENAPI_SCHEMA_FILE` for contract sync.
4. Add only the public test credentials needed by enabled browser integrations.
5. Run `yarn api:sync`.
6. Start the separate NestJS server, then run `yarn dev`.

For a live Turnstile check, use a registered development widget and matching server secret. Cloudflare dummy keys do not supply the action required by this API. The automated tests use deterministic mocks. The web requires Turnstile for `NEXT_PUBLIC_APP_ENV=production`.

When updating an existing checkout, remove web `APP_ENV` and `SENTRY_AUTH_TOKEN` from local and hosted config. The current web configuration uses `NEXT_PUBLIC_APP_ENV` and has no source-map upload credential.

## Deployment validation

Before production deployment, verify:

- public origins use HTTPS and have no trailing-path ambiguity
- API and web CORS, credential, cookie domain, and SameSite settings agree
- Paddle environment and client token belong to the same environment
- Turnstile hostname configuration includes the production domain
- Turnstile uses the same enabled state on both apps and action names `signup`, `login`, `forgot_password`, and `contact`
- Google login is shown only when server client credentials exist and Google allows the server callback URL
- analytics consent behavior matches the deployment jurisdiction
- HSTS is enabled only after HTTPS is correct for the complete host scope
- source maps are private when uploaded to a monitoring provider
