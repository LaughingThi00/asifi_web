import Link from "next/link";
import { AlertTriangle, ArrowRight, CircleCheck, Users } from "lucide-react";
import { PageHeading } from "@/components/layout/page-heading";
import { Badge } from "@/components/ui/badge";
import { adminModules } from "@/config/admin";
import { createServerApiClient } from "@/lib/api/server";

export default async function AdminDashboardPage() {
  const client = await createServerApiClient();
  const overview = await client.GET("/admin/overview").catch(() => null);
  const data = overview?.data;
  return (
    <main className="mx-auto max-w-[90rem] px-4 py-7 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Operations"
        title="Admin dashboard"
        description="Dense controls for reviewing server-owned state. Every operation remains authorized and audited by NestJS."
      />
      <section
        className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Operational summary"
      >
        <AdminMetric
          label="Active users"
          value={data ? String(data.activeUsers) : "Unavailable"}
          icon={Users}
        />
        <AdminMetric
          label="Open reports"
          value={data ? String(data.openReports) : "Unavailable"}
          icon={AlertTriangle}
          warning={Boolean(data?.openReports)}
        />
        <AdminMetric
          label="Failed webhooks"
          value={data ? String(data.failedWebhooks) : "Unavailable"}
          icon={AlertTriangle}
          warning={Boolean(data?.failedWebhooks)}
        />
        <AdminMetric
          label="Integrations"
          value={data?.integrationHealth ?? "Unavailable"}
          icon={CircleCheck}
        />
      </section>
      <section className="mt-10" aria-labelledby="modules-title">
        <div className="flex items-center justify-between gap-4">
          <h2 id="modules-title" className="text-lg font-semibold">
            Modules
          </h2>
          <Badge>{adminModules.length} available</Badge>
        </div>
        <div className="divide-line border-line mt-3 divide-y border-y">
          {adminModules.map((module) => (
            <Link
              key={module.slug}
              href={`/admin/${module.slug}`}
              prefetch={false}
              className="hover:bg-subtle grid min-h-16 grid-cols-[1fr_auto] items-center gap-4 px-2"
            >
              <span>
                <span className="block font-semibold">{module.label}</span>
                <span className="text-muted mt-1 block text-sm">{module.description}</span>
              </span>
              <ArrowRight className="text-faint size-4" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

function AdminMetric({
  label,
  value,
  icon: Icon,
  warning = false,
}: {
  label: string;
  value: string;
  icon: typeof Users;
  warning?: boolean;
}) {
  return (
    <div className="border-line bg-surface border p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted text-sm">{label}</p>
        <Icon
          className={warning ? "text-warning size-4" : "text-faint size-4"}
          aria-hidden="true"
        />
      </div>
      <p className="mt-3 text-2xl font-semibold capitalize tabular-nums">{value}</p>
    </div>
  );
}
