# API Integration

## Contract flow

The separate NestJS `server` publishes the authoritative OpenAPI document. The frontend consumes that contract without copying DTOs by hand.

```text
NestJS OpenAPI
  -> schema sync script
  -> src/lib/api/generated/schema.ts
  -> openapi-fetch client
  -> feature queries and mutations
  -> Server Components or TanStack Query
```

Run:

```bash
yarn api:sync
```

The sync command reads one configured source:

- `OPENAPI_SCHEMA_FILE` for a local JSON document
- `OPENAPI_SCHEMA_URL` for a running development server. Leave `OPENAPI_SCHEMA_FILE` blank when selecting the URL.

The command must fail on a missing, unreachable, invalid, or empty schema. Generated files contain a warning and are never edited manually.

## Change workflow

1. Change the DTO or operation in `server`.
2. Run `yarn openapi:generate` in `server` and copy the output to `web/openapi/openapi.json`.
3. Run `yarn api:sync` in `web`.
4. Review the generated diff for unexpected contract changes.
5. Adapt the handwritten transport or feature code.
6. Run `yarn typecheck`, relevant tests, and `yarn build`.
7. Commit the server and web contract changes in a coordinated release.

Regenerate from the checked-in schema artifact and review the generated diff before release. A reproducible build uses the reviewed artifact.

## Transport conventions

The shared transport is based on the platform Fetch API through `openapi-fetch`.

- Build request URLs from validated configuration.
- Use `credentials: 'include'` for requests that rely on the backend session cookie.
- Do not attach bearer credentials from browser storage.
- Set `Accept` explicitly where useful.
- Set `Content-Type` only when the body format requires it. Let the browser set multipart boundaries.
- Preserve `AbortSignal` so navigation, search, and superseded requests can cancel work.
- Parse errors defensively. A proxy or outage may return non-JSON content.
- Surface the server request or trace ID in diagnostic UI when available.
- Never retry a mutation automatically unless the operation is idempotent by contract.

Axios is not part of the base stack. Add it only through a documented decision that names a requirement Fetch cannot reasonably meet.

## CSRF

The server defines the CSRF protocol. The frontend integration must support this sequence:

1. Obtain a CSRF token from the server.
2. Keep the sensitive token in memory where practical.
3. Send it in the server-specified header on state-changing requests.
4. Refresh it after login, logout, account switching, or an explicit token failure.
5. Never persist it in localStorage, sessionStorage, or IndexedDB.

Safe reads normally do not send the CSRF header. Mutating methods and server-designated sensitive actions do. Cookie SameSite settings are defense in depth, not a substitute for the agreed CSRF protocol.

## Error contract

Normalize failures into a small frontend shape while retaining the original typed response when needed:

```ts
type ApiFailure = {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
};
```

The server owns error codes and business meaning. UI maps known codes to localized, actionable copy. Unknown failures use a safe fallback and may show the request ID. Do not display stack traces, raw HTML, internal object keys, or secrets.

Handle at least:

- `401`: session missing or expired, then refresh session state or request sign-in
- `403`: authenticated but not allowed, with no privilege inference
- `409`: stale state or conflict, then refetch authoritative data
- `422`: validated field or domain errors
- `429`: rate limited, respecting `Retry-After` when present
- `5xx`: retry only safe reads and provide a recovery action

## Server and client reads

Use Server Components for initial data when this improves latency and avoids hydration. Forward only the required cookies and headers. Never place sensitive responses in a shared Next.js cache.

Use TanStack Query when the UI needs:

- client-driven filtering or pagination
- polling, including payment status
- mutation state and targeted invalidation
- background refresh
- dependent interactive reads

Query keys live with their feature and include every input that changes the response, such as organization, locale, filters, and page. Never include raw credentials or sensitive tokens in query keys. Clear user-scoped query data when the session identity changes.

## Cache policy

| Request class               | Default                                 |
| --------------------------- | --------------------------------------- |
| Public immutable assets     | Long-lived content-hash caching         |
| Public catalog data         | Explicit server-controlled revalidation |
| User account data           | Private, no shared cache                |
| Admin data                  | Private, no shared cache                |
| Payment status and checkout | No store or short private polling cache |
| Mutations                   | No store                                |
| Private media               | Server-controlled private caching only  |

The service worker follows the stricter policy in [PWA.md](./PWA.md).

## Pagination and filters

List endpoints should use server pagination. Keep meaningful filters, sort, search, and page in the URL so views are shareable and browser navigation behaves correctly. Serialize only validated known parameters. Debounce text search and cancel superseded reads.

Do not download every admin record and filter it in the browser.

## Contract review checklist

- Operation has a stable `operationId`.
- Request and response schemas are explicit.
- Nullability matches runtime behavior.
- Authentication and error responses are documented.
- Money uses an integer minor-unit representation plus ISO currency.
- Date and time strings specify format and timezone semantics.
- Pagination metadata is typed.
- Upload content types and size limits are documented.
- Generated output is current and untouched by hand.
- UI does not reconstruct business rules omitted by the response.
