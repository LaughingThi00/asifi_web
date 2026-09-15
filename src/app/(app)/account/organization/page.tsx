import { PageHeading } from "@/components/layout/page-heading";
import { Badge } from "@/components/ui/badge";
import { featureConfig } from "@/config/features";

export default function OrganizationPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Account"
        title="Organization"
        description="Workspace membership, invitations, roles, and billing remain server-authorized."
      />
      <section className="border-line mt-10 border-y py-8">
        <Badge>{featureConfig.organizations ? "Enabled" : "Disabled"}</Badge>
        <h2 className="mt-4 text-xl font-semibold">Organization-ready boundary</h2>
        <p className="pretty text-muted mt-2 max-w-2xl">
          Enable this module in central feature configuration after the NestJS organization contract
          exists. Do not infer membership from a route or browser-provided organization ID.
        </p>
      </section>
    </main>
  );
}
