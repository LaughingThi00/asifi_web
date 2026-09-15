import { PageHeading } from "@/components/layout/page-heading";
import { CheckoutWorkspace } from "@/features/payments/components/checkout-workspace";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; paymentId?: string; returnTo?: string }>;
}) {
  const { plan, paymentId, returnTo } = await searchParams;
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Account"
        title="Billing"
        description="The server creates every checkout and confirms every payment. This page never grants access on its own."
      />
      <section className="mt-10">
        <CheckoutWorkspace
          initialPlanId={plan}
          initialPaymentId={paymentId}
          successRedirect={returnTo}
        />
      </section>
    </main>
  );
}
