import type { Metadata } from "next";
import { ContactForm } from "@/features/contact/contact-form";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Contact", path: "/contact" });

export default function ContactPage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
      <header>
        <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">Contact</p>
        <h1 className="balanced font-display mt-4 text-5xl sm:text-6xl">
          Give support enough context.
        </h1>
        <p className="pretty text-muted mt-5 max-w-md">
          This form submits to the server. Replace this base copy with the support expectations of
          your product.
        </p>
      </header>
      <section className="max-w-xl">
        <ContactForm />
      </section>
    </main>
  );
}
