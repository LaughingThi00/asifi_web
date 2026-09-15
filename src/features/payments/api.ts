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
  return unwrapApiResult(
    await getBrowserApiClient().POST("/payments/checkouts", {
      body: { planId, provider },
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

export async function createBillingPortal(): Promise<string> {
  const result = unwrapApiResult(await getBrowserApiClient().POST("/payments/portal"));
  return result.url;
}
