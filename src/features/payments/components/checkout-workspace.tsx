"use client";

import { useQuery } from "@tanstack/react-query";
import { Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Selection } from "@/components/ui/selection";
import { config } from "@/config/config";
import { featureConfig } from "@/config/features";
import {
  createBillingPortal,
  createCheckout,
  getPayment,
  listPlans,
} from "@/features/payments/api";
import type { CheckoutResult } from "@/features/payments/types";
import { errorMessage } from "@/lib/api/errors";
import { trackEvent } from "@/lib/analytics/events";
import { isTrustedApiAssetUrl, isTrustedBillingUrl } from "@/lib/security/urls";

export function CheckoutWorkspace({ initialPlanId }: { initialPlanId?: string | undefined }) {
  const plans = useQuery({ queryKey: ["billing", "plans"], queryFn: listPlans });
  const [planId, setPlanId] = useState(initialPlanId ?? "");
  const [checkout, setCheckout] = useState<CheckoutResult | null>(null);
  const [pending, setPending] = useState<"paddle" | "pay2s" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedPlanId = planId || plans.data?.find((plan) => plan.available)?.id || "";

  async function start(provider: "paddle" | "pay2s") {
    if (!selectedPlanId) return;
    setPending(provider);
    setError(null);
    try {
      const result = await createCheckout(selectedPlanId, provider);
      setCheckout(result);
      trackEvent("checkout_started", { provider, planId: selectedPlanId });
      if (result.provider === "paddle") {
        const token = config.payments.paddleClientToken;
        if (!token) throw new Error("Paddle is not configured for this environment.");
        const { initializePaddle } = await import("@paddle/paddle-js");
        const paddle = await initializePaddle({
          token,
          environment: config.payments.paddleEnvironment,
        });
        if (!paddle) throw new Error("Paddle checkout could not start. Try again.");
        paddle.Checkout.open({ transactionId: result.transactionId });
      }
    } catch (caught) {
      setCheckout(null);
      setError(errorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(20rem,1.1fr)]">
      <section>
        <Selection
          label="Plan"
          value={selectedPlanId || null}
          options={(plans.data ?? []).map((plan) => ({
            value: plan.id,
            label: plan.name,
            description: plan.displayPrice,
            disabled: !plan.available,
          }))}
          placeholder="Choose a server plan"
          isLoading={plans.isPending}
          disabled={plans.isError}
          onChange={(value) => {
            setPlanId(value ?? "");
            setCheckout(null);
          }}
        />
        {plans.isError ? (
          <p className="text-danger mt-2 text-sm" role="alert">
            {errorMessage(plans.error)}
          </p>
        ) : null}

        <div className="mt-7 grid gap-3">
          {featureConfig.payments.pay2s ? (
            <Button
              type="button"
              onClick={() => void start("pay2s")}
              disabled={!selectedPlanId || pending !== null}
              pending={pending === "pay2s"}
              pendingLabel="Creating payment…"
            >
              Pay with Pay2S
            </Button>
          ) : null}
          {featureConfig.payments.paddle ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void start("paddle")}
              disabled={!selectedPlanId || pending !== null}
              pending={pending === "paddle"}
              pendingLabel="Opening checkout…"
            >
              Pay with Paddle
            </Button>
          ) : null}
          <BillingPortalButton />
        </div>
        {error ? (
          <p className="bg-danger/10 text-danger mt-4 rounded-md p-3 text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <section aria-live="polite">
        {checkout?.provider === "pay2s" ? (
          <Pay2sPanel checkout={checkout} />
        ) : checkout?.provider === "paddle" ? (
          <PaymentStatusPanel paymentId={checkout.paymentId} provider="paddle" />
        ) : (
          <div className="border-line-strong text-muted grid min-h-64 place-items-center rounded-lg border border-dashed p-8 text-center text-sm">
            Choose a server plan and payment provider. Prices and checkout state are never created
            in the browser.
          </div>
        )}
      </section>
    </div>
  );
}

function Pay2sPanel({ checkout }: { checkout: Extract<CheckoutResult, { provider: "pay2s" }> }) {
  const amount = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: checkout.currency,
  }).format(checkout.amount);
  return (
    <div className="border-line bg-surface rounded-lg border p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Bank transfer</h2>
        <Badge tone="warning">Pending</Badge>
      </div>
      {checkout.qrImageUrl && isTrustedApiAssetUrl(checkout.qrImageUrl) ? (
        // The backend provides an authorized application URL. Next image optimization is intentionally bypassed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={checkout.qrImageUrl}
          alt="Pay2S payment QR code"
          className="mx-auto mt-5 aspect-square w-full max-w-64 rounded-md bg-white object-contain p-3 outline outline-1 outline-black/10"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="bg-subtle mt-5 rounded-md p-4 font-mono text-xs break-all">
          {checkout.qrPayload}
        </div>
      )}
      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Amount</dt>
          <dd className="font-semibold tabular-nums">{amount}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Transfer code</dt>
          <dd className="font-mono font-semibold">{checkout.transferCode}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Expires</dt>
          <dd>
            {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
              new Date(checkout.expiresAt),
            )}
          </dd>
        </div>
      </dl>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="mt-5"
        onClick={() => void navigator.clipboard.writeText(checkout.transferCode)}
      >
        <Copy aria-hidden="true" />
        Copy transfer code
      </Button>
      <div className="mt-6">
        <PaymentStatusPanel paymentId={checkout.paymentId} provider="pay2s" />
      </div>
    </div>
  );
}

function PaymentStatusPanel({
  paymentId,
  provider,
}: {
  paymentId: string;
  provider: "paddle" | "pay2s";
}) {
  const payment = useQuery({
    queryKey: ["payment", paymentId],
    queryFn: () => getPayment(paymentId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status && status !== "pending") return false;
      return typeof document === "undefined" || document.visibilityState === "visible"
        ? 3_000
        : false;
    },
    refetchIntervalInBackground: false,
  });
  const status = payment.data?.status ?? "pending";
  const tone = status === "succeeded" ? "success" : status === "pending" ? "warning" : "danger";
  return (
    <div className="border-line flex flex-wrap items-center justify-between gap-3 border-t pt-4">
      <div>
        <p className="text-sm font-semibold">Server payment status</p>
        <p className="text-muted mt-1 text-xs">
          A browser redirect or Paddle event does not confirm payment.
        </p>
      </div>
      <Badge tone={tone}>
        {provider} / {status}
      </Badge>
      {payment.isError ? (
        <p className="text-danger w-full text-sm" role="alert">
          {errorMessage(payment.error)}
        </p>
      ) : null}
    </div>
  );
}

function BillingPortalButton() {
  const [error, setError] = useState<string | null>(null);
  async function openPortal() {
    setError(null);
    try {
      const url = await createBillingPortal();
      if (!isTrustedBillingUrl(url))
        throw new Error("The server returned an untrusted billing address.");
      window.location.assign(url);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }
  return (
    <>
      <Button type="button" variant="quiet" onClick={() => void openPortal()}>
        <ExternalLink aria-hidden="true" />
        Manage existing billing
      </Button>
      {error ? (
        <p className="text-danger text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
