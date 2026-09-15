import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Terms", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      summary="A project starter, not final legal advice. Replace each section after the product, operator, jurisdiction, and commercial model are known."
    >
      <section>
        <h2>Service operator</h2>
        <p>
          Name the legal operator, contact address, governing jurisdiction, and effective date
          before launch.
        </p>
      </section>
      <section>
        <h2>Accounts and acceptable use</h2>
        <p>
          Describe account eligibility, credential responsibilities, prohibited conduct, moderation,
          suspension, and appeal behavior. The server must log any required terms acceptance.
        </p>
      </section>
      <section>
        <h2>Payments and cancellation</h2>
        <p>
          State the providers, currencies, taxes, renewal terms, cancellation path, refund policy,
          and the server-confirmed status that controls access.
        </p>
      </section>
      <section>
        <h2>Content and media</h2>
        <p>
          Explain ownership, licenses, visibility, removal, retention, reporting, and how private
          media is authorized.
        </p>
      </section>
      <section>
        <h2>Liability and disputes</h2>
        <p>
          Have qualified counsel write the warranty, limitation, indemnity, dispute, and governing
          law terms for the actual product.
        </p>
      </section>
    </LegalPage>
  );
}
