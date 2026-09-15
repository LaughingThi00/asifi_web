import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { PrivacySettingsButton } from "@/features/privacy/privacy-settings-button";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Privacy", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      summary="This template identifies the decisions a product must document. Replace it with a policy that matches real data flows before launch."
    >
      <section>
        <h2>Data controller</h2>
        <p>Name the controller, privacy contact, applicable jurisdictions, and effective date.</p>
      </section>
      <section>
        <h2>Data collected</h2>
        <p>
          List account, product, payment, device, support, moderation, and media data actually
          processed. Do not claim less than the server and providers collect.
        </p>
      </section>
      <section>
        <h2>Purpose and legal basis</h2>
        <p>
          Map each data category to a specific purpose, legal basis, retention period, and
          recipient.
        </p>
      </section>
      <section>
        <h2>Providers and transfers</h2>
        <p>
          List the production providers for hosting, payments, analytics, monitoring, email, and
          media. Document international transfers where required.
        </p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>
          Describe access, correction, deletion, objection, consent withdrawal, and complaint
          routes. Some requests may require server-side identity verification.
        </p>
        <div className="mt-5">
          <PrivacySettingsButton />
        </div>
      </section>
    </LegalPage>
  );
}
