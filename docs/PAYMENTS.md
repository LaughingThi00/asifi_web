# Payments

## Boundary

The NestJS `server` creates orders and checkouts, calculates prices, validates plans and action costs, verifies provider events, processes webhooks, and reconciles final status. The web application starts a server-defined flow and displays server-reported state.

A provider callback, Paddle event in the browser, QR display, or success URL is not proof of payment.

## Frontend domain

Provider-neutral view types may include:

```ts
type CheckoutResult = {
  checkoutId: string;
  provider: "paddle" | "pay2s";
  status: PaymentStatus;
  nextAction?: unknown;
};

type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "refunded";
type SubscriptionStatus = "inactive" | "trialing" | "active" | "past_due" | "paused" | "canceled";
type Entitlement = { key: string; enabled: boolean; limit?: number; remaining?: number };
```

Exact fields and enum values come from generated OpenAPI types. Frontend view models may normalize presentation, but must not erase provider-specific capabilities or invent business state.

Use integer minor units and ISO 4217 currency codes. Format with the active locale. Never calculate authoritative totals, discounts, taxes, exchange rates, credits, or entitlements in the browser.

## Shared flow

1. User selects a server-provided offer or action.
2. Web asks the server to create a checkout or pending payment.
3. Server returns a provider-specific next action and authoritative identifiers.
4. Web displays the provider UI.
5. Web listens on Socket.IO namespace `/payments` for `payment.status.changed` and also polls the server with bounded backoff.
6. Server processes provider confirmation and returns the final state.
7. Web invalidates account, plan, entitlement, balance, and transaction queries as appropriate.

Creating an order is a mutation and requires credentials and CSRF protection. Prevent accidental duplicate submissions in the UI, and rely on server idempotency for real duplicate protection.

## Paddle

The browser may contain:

- `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`
- `NEXT_PUBLIC_PADDLE_ENVIRONMENT` set to `sandbox` or `production`
- Paddle's public checkout identifiers returned by the server

The browser must never contain a Paddle API key or webhook secret.

Flow:

1. Ask the server to create or prepare the transaction.
2. Load Paddle.js through `@paddle/paddle-js` 1.6.5 only on a route that needs it.
3. Open checkout using the server response.
4. Treat browser events as progress hints.
5. On close, redirect, or completion, fetch authoritative status from the server.
6. Render success, pending, failure, cancellation, or recovery based on that response.

Validate any return location as a same-origin relative path or explicit allowlisted origin. Billing management also starts through a server-created portal or provider link.

## Pay2S

Pay2S is a distinct flow and is not forced into Paddle semantics.

The server response may provide a display amount, transfer description, expiry, QR payload or server media reference, and polling identifier. The web displays only returned values and must not assemble bank credentials, signatures, or secret-bearing URLs.

The UI supports:

- order creation
- QR or transfer instructions returned by the server
- a visible expiry and pending state
- bounded polling or server-driven refresh
- success, expired, failed, and retry states
- recovery after reload using a safe server-visible payment identifier

The WebSocket uses the origin of `NEXT_PUBLIC_API_URL`, sends only the server's HttpOnly cookies, and is loaded dynamically only while a payment is pending. Its payload is an invalidation hint, not proof of payment. A matching event causes an immediate REST refetch; polling continues as the fallback. Only a REST `succeeded` response can show the shared success toast, refresh entitlements/notifications, and redirect to a validated internal path.

Do not ship hardcoded top-up packages, conversion ratios, bonuses, VIP prices, or action costs. Those are server-owned catalog data.

## Plans, subscriptions, and credits

The web renders plans, subscription state, usage, credit balance, entitlements, and action prices returned by the server. It can centralize display selectors, but cannot grant a capability or decrement an authoritative balance.

Support free, subscription, one-time, credit, trial, and action-priced products without spreading plan-name comparisons through components.

## Status UX

- Pending states explain that confirmation is still in progress.
- Success is rendered only after a server `paid` or equivalent state.
- Failure states preserve a safe retry path and avoid duplicate orders.
- Expired QR instructions cannot be reused.
- Refund and dispute states use server-provided status and support guidance.
- Keep the checkout identifier out of logs and analytics unless it is explicitly classified as safe.

## Analytics and privacy

Track coarse events such as checkout opened or payment status category only after consent when required. Never send payment method details, transaction payloads, bank information, Paddle customer data, secrets, or unredacted error bodies to analytics.

## Tests

Cover:

- Paddle initialization in sandbox and missing-config failure
- server checkout creation and duplicate-click prevention
- same-origin return URL validation
- redirect that remains pending until server confirmation
- Pay2S pending, polling, expiry, failure, and paid states
- session expiration and CSRF rejection during order creation
- server-provided plan, entitlement, and action-cost rendering
- query invalidation after confirmed payment
