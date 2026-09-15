---
name: add-plan
description: Add plan, entitlement, quota, usage, credit, trial, or action-price presentation. Use when building pricing or upgrade UI and admin plan views without moving plan authority into the frontend.
---

# Add Plan Presentation

## Non-negotiable boundary

The server is the sole source of truth for plan definitions, prices, billing intervals, entitlements, quotas, remaining usage, trials, credits, and action costs. The frontend only renders values returned by the server. Never hardcode authoritative plans or infer an entitlement from a plan name.

## Workflow

1. Confirm the product's purchase models and currencies in `docs/PROJECT_DECISIONS.md`; inspect the generated plan/entitlement contract.
2. Fetch catalog and account-specific access data through the established typed API layer.
3. Build presentation helpers such as `canUse`, `getLimit`, `getRemaining`, and `getActionCost` only over the current server response. Keep their result advisory; the server must enforce every action.
4. Handle loading, unavailable, stale, unlimited, exhausted, grandfathered, trial, and unknown values explicitly. Do not silently grant access when data is missing.
5. Drive pricing, upgrade prompts, quota meters, and admin editors from stable server identifiers and localized server-supported values; avoid plan checks scattered across components.
6. Send admin edits to server APIs and render the returned canonical result. Never make local optimistic access grants.
7. Test multiple currencies/purchase models, exhausted and unlimited quotas, unknown entitlements, stale responses, and server rejection.
8. Update plan/payment/admin documentation as needed, then run `verify-changes`.
