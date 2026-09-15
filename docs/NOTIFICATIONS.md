# Notifications

## Ownership and transport

NestJS owns notification creation, persistence, authorization, channel policy, templates, retries, retention, and email/Web Push delivery. The web app owns display, read mutations, preferences, Push subscription UX, service-worker rendering, safe click routing, and client cache recovery.

Use REST for initial load, cursor/page recovery, pagination, mark-read mutations, and preferences. Use authenticated SSE at `/api/v1/notifications/events` only for lightweight server-to-client updates. Do not add WebSocket solely for notifications.

## In-app flow

`NotificationCenter` uses generated OpenAPI notification types and an infinite query. It renders loading, empty, error, unread, timestamp, safe target, mark-one, mark-all, and load-more states. Because the current server contract has no bulk endpoint, mark-all performs the existing typed per-item mutation concurrently; add a server bulk endpoint before optimizing very large inboxes.

`NotificationRealtimeBridge` is mounted in the protected application layout, so one `useNotificationRealtime` connection serves every application screen. It reconnects with capped exponential backoff, deduplicates event IDs, updates the REST cache, and invalidates REST data after disconnect. SSE data is an optimization; REST remains the recovery/source-of-truth path. Server events should use `id:` and either the default message event or `event: notification`.

The presentation policy is centralized: a new event may show one deduplicated info toast only when the user is not already on the notification page. A persistent notification does not automatically imply a toast or OS notification.

## Preferences and channels

The current generated contract exposes in-app, security email, and product email preferences. Security email is displayed as required/non-disableable. Web Push is device-specific and managed separately by `WebPushControl`. The backend should evolve the generated DTO when product-specific categories, quiet hours, digests, or channel matrices are required.

## Testing and local development

Component tests cover rendering, unread count, mark-one, and mark-all. Pure cache tests cover duplicate SSE events. For local SSE, serve `text/event-stream`, credentials, periodic comments/heartbeats, stable event IDs, and reconnect-aware recovery. Do not put secrets or sensitive lock-screen text in test payloads.
