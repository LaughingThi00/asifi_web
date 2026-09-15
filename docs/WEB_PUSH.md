# Web Push

This project uses the standards-based Push API, Notifications API, Service Worker, and VAPID. Firebase Cloud Messaging is not part of the architecture.

## Server contract

The NestJS server owns VAPID keys and delivery. The browser reads only the public key from `GET /api/v1/notifications/push/public-key`. It registers a subscription with `POST /api/v1/notifications/push/subscriptions` and removes the endpoint with `DELETE` on the same path. Add these endpoints to the server OpenAPI contract, then regenerate `src/lib/api/generated/schema.ts`; the current client module is the integration foundation until that contract exists.

Never place the private VAPID key or a duplicate public-key environment variable in the web app.

## User flow

`WebPushControl` checks capability and current subscription without prompting. Permission is requested only after the user clicks **Enable push**. Denial is reported without repeated/manipulative prompts. iOS/iPadOS users are briefly guided to install the PWA first when required, then can retry from the installed app.

Subscription creation waits for a service worker, decodes the URL-safe VAPID key, recovers an existing subscription, and sends the browser-generated subscription to the server. Unsubscribe removes server state before removing the browser subscription. A `pushsubscriptionchange` message marks the device state stale; the control resets to a user-driven enable action so the authenticated client can register the replacement safely.

## Service worker

`public/sw.js` validates all application targets as same-origin paths. `push` renders title/body and optional safe icon, badge, image, type, notification ID, and unread count. `notificationclick` focuses/navigates an existing app window or opens one. Badging is feature-detected; the server unread count remains authoritative.

Payloads must avoid secrets and sensitive lock-screen content. Default icons are placeholders and must be reviewed during branding.

## Testing

Unit tests cover unsupported browsers, denied permission, public-key retrieval, subscribe persistence, and unsubscribe. Test real Push delivery in HTTPS staging on Chromium and an installed iOS/iPadOS PWA; localhost browser emulation cannot prove provider delivery or OS presentation.
