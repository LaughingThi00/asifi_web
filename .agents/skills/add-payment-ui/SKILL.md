---
name: add-payment-ui
description: Add or change Pay2S or Paddle checkout, billing, transaction, subscription, and payment-status interfaces while keeping orders, reconciliation, pricing, and payment truth on the NestJS server.
---

# Add Payment UI

## Workflow

1. Confirm provider, purchase model, currency, and enabled flows in `docs/PROJECT_DECISIONS.md`; verify the generated server contract before coding.
2. Ask the server to create orders/checkouts and fetch their status. Never calculate authoritative totals, grant entitlements, reconcile payments, or accept a redirect as proof of success.
3. For Paddle, expose only the approved public client token and environment; keep API keys and webhook secrets server-side. Use the current established Paddle.js boundary.
4. For Pay2S, render QR data or instructions returned by the server and represent pending, paid, expired, cancelled, and error states. Do not invent provider parity.
5. Poll or refresh status with bounded backoff, cancellation, visibility awareness, and a recoverable timeout. Stop on terminal server states.
6. Reuse provider-neutral UI concepts only where semantics truly match; do not duplicate provider or NestJS DTOs as handwritten authority models.
7. Keep secrets, sensitive payment fields, and personal data out of URLs, logs, analytics, browser storage, and service-worker caches.
8. Test checkout entry, server rejection, duplicate action protection, pending refresh, expired/error handling, redirect return, and server-confirmed success.
9. Update `docs/PAYMENTS.md` and relevant environment/security docs, then run `verify-changes`.
