"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { listPlans } from "@/features/payments/api";
import { errorMessage } from "@/lib/api/errors";

export function PricingCatalog({ accountMode = false }: { accountMode?: boolean }) {
  const plans = useQuery({ queryKey: ["billing", "plans"], queryFn: listPlans });

  if (plans.isPending) return <PricingSkeleton />;
  if (plans.isError) {
    return (
      <div className="border-danger border-s-2 py-3 ps-5" role="alert">
        <p className="font-semibold">Plans are unavailable.</p>
        <p className="text-muted mt-1 text-sm">{errorMessage(plans.error)}</p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="mt-4"
          onClick={() => void plans.refetch()}
        >
          Try again
        </Button>
      </div>
    );
  }
  if (plans.data.length === 0)
    return <p className="text-muted">The server has not published any plans.</p>;

  return (
    <div className="border-line bg-line grid gap-px overflow-hidden rounded-lg border lg:grid-cols-3">
      {plans.data.map((plan) => (
        <article key={plan.id} className="bg-surface flex min-h-full flex-col p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">{plan.name}</h2>
              <p className="font-display mt-2 text-4xl tabular-nums">{plan.displayPrice}</p>
            </div>
            <Badge>{plan.kind.replace("_", " ")}</Badge>
          </div>
          {plan.billingInterval ? (
            <p className="text-muted mt-2 text-sm">Billed per {plan.billingInterval}</p>
          ) : (
            <div className="h-7" />
          )}
          <ul className="mt-6 grid gap-3 text-sm">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <Check className="text-success mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Button
              asChild
              variant={plan.kind === "free" ? "secondary" : "primary"}
              className="w-full"
            >
              <Link
                href={
                  accountMode
                    ? `/account/billing?plan=${encodeURIComponent(plan.id)}`
                    : `/login?next=${encodeURIComponent(`/account/billing?plan=${plan.id}`)}`
                }
                prefetch={false}
              >
                {plan.kind === "free" ? "Use this plan" : "Choose plan"}
              </Link>
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

function PricingSkeleton() {
  return (
    <div
      className="border-line bg-line grid gap-px overflow-hidden rounded-lg border lg:grid-cols-3"
      aria-label="Loading plans"
    >
      {[0, 1, 2].map((item) => (
        <div key={item} className="bg-surface h-80 animate-pulse p-6">
          <div className="bg-subtle h-5 w-24 rounded-sm" />
          <div className="bg-subtle mt-5 h-10 w-32 rounded-sm" />
          <div className="bg-subtle mt-10 h-28 rounded-sm" />
        </div>
      ))}
    </div>
  );
}
