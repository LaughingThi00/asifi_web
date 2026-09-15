# Admin Application

## Purpose

The admin application is a protected, information-dense interface for operating the product. It favors clarity, auditability, and fast repeated work over decorative marketing patterns.

The NestJS server authorizes every read and mutation. Route guards, hidden navigation, disabled buttons, and role labels are convenience only.

## Shell

The reusable shell provides:

- compact desktop sidebar with active state and optional counters
- mobile navigation that fits the selected modules
- page title, breadcrumbs where useful, and primary action
- responsive filter and action areas
- loading, empty, forbidden, and error states
- `noindex` metadata for every admin route

Desktop supports dense tables and persistent filters. Mobile uses a readable list or priority columns, filter drawer, and sticky primary actions where appropriate. It must not squeeze an entire desktop table below usable width.

## Modules

Projects enable only required modules through central feature configuration:

- dashboard
- users and user details
- roles and permissions
- plans and plan entitlements
- action prices or credit costs
- payments, subscriptions, and transactions
- violation reports and moderation queue
- media
- organizations, teams, members, and invitations
- system configuration
- feature flags
- audit logs
- webhook events and errors
- health and integration status

Avoid loading all modules or all records on the dashboard.

## Collection views

List state belongs in validated URL parameters when practical:

- search
- filters
- sort field and direction
- page and page size
- selected saved view when supported

This makes views shareable, preserves browser navigation, and avoids hidden component state. Unknown or invalid parameters fall back safely. Changing a filter resets pagination.

The server performs filtering, sorting, and pagination. Debounce search, cancel superseded requests, and show total or next-page information returned by the server. Use virtualization only after pagination and measured need.

## Actions

- Keep row actions compact and discoverable.
- Give icon-only actions an accessible name and adequate touch target.
- Use bulk actions only for explicitly selected rows and show the selection count.
- State the exact consequence of destructive or high-impact operations.
- Require stronger confirmation or reauthentication when the server policy calls for it.
- Disable repeated submission while a request is active, but rely on server idempotency and authorization.
- After success, refresh affected counts, rows, details, and audit views.

Never perform optimistic updates for irreversible financial, permission, moderation, or deletion actions unless the server contract makes rollback safe.

## Sensitive modules

### Roles and permissions

Render the server-defined permission catalog. Do not keep a competing role matrix in frontend constants. Show inherited or effective permissions if returned by the server.

### Plans and action pricing

Edit server-defined identifiers and values with currency and unit labels. Confirmation must identify downstream impact. The server validates all relationships and effective dates.

### Payments and webhooks

Show provider, external reference, amount, currency, timestamps, authoritative status, and safe diagnostic identifiers. Redact payload secrets and personal payment data. A retry or reconcile action calls a dedicated audited server endpoint.

### Moderation and media

Use safe previews. Treat user HTML, SVG, files, and external links as hostile. Record reason and actor for moderation actions when the server requires them.

### Feature flags and configuration

Show environment and scope. Avoid generic JSON editing when a typed control is possible. A frontend flag does not grant server capability.

### Audit logs

Audit records are append-only from the UI perspective. Provide filtering and detail views without edit or delete affordances unless an explicit retention endpoint exists.

## Accessibility

Tables have captions or accessible names, column headers, keyboard-reachable controls, and announced sort state. Dialog focus returns to the invoking control. Status must not rely on color alone. Dense interfaces still maintain readable text, visible focus, and usable touch targets.

## Tests

Cover anonymous, authenticated non-admin, and authorized states. Critical tests include URL-backed filtering, server pagination, bulk selection scope, destructive confirmation wording, permission changes, payment diagnostics, moderation actions, and stale conflict recovery.
