import { getBrowserApiClient } from "@/lib/api/client";
import { unwrapApiResult } from "@/lib/api/errors";
import type { CheckoutResult, Payment, Plan } from "@/features/payments/types";

export async function listPlans(): Promise<readonly Plan[]> {
  return unwrapApiResult(await getBrowserApiClient().GET("/billing/plans"));
}

export async function createCheckout(
  planId: string,
  provider: "paddle" | "pay2s",
): Promise<CheckoutResult> {
  const idempotencyKey = crypto.randomUUID();
  return unwrapApiResult(
    await getBrowserApiClient().POST("/payments/checkouts", {
      body: { planId, provider },
      headers: { "Idempotency-Key": idempotencyKey },
    }),
  );
}

export async function getPayment(paymentId: string): Promise<Payment> {
  return unwrapApiResult(
    await getBrowserApiClient().GET("/payments/{paymentId}", {
      params: { path: { paymentId } },
    }),
  );
}
