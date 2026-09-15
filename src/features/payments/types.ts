import type { components } from "@/lib/api/generated/schema";

export type CheckoutResult = components["schemas"]["CheckoutResult"];
export type PaymentStatus = components["schemas"]["Payment"]["status"];
export type Payment = components["schemas"]["Payment"];
export type Plan = components["schemas"]["Plan"];

export type SubscriptionStatus =
  "none" | "trialing" | "active" | "past_due" | "paused" | "canceled";
