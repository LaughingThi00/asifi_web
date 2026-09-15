import type { Metadata } from "next";
import { PricingCatalog } from "@/features/payments/components/pricing-catalog";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Pricing",
  path: "/pricing",
  description: "Plans and prices returned by the connected server.",
});

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">Server catalog</p>
        <h1 className="balanced font-display mt-4 text-5xl sm:text-6xl">
          Pricing without duplicated rules.
        </h1>
        <p className="pretty text-muted mt-5 text-lg">
          The API supplies names, amounts, intervals, availability, and entitlements. This page only
          presents them.
        </p>
      </header>
      <section className="mt-12" aria-label="Plans">
        <PricingCatalog />
      </section>
    </main>
  );
}
