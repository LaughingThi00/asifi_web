import { AlertCircle, CheckCircle2, CircleDollarSign, ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/layout/page-heading";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { requireUser } from "@/features/auth/server/session";
import { createServerApiClient } from "@/lib/api/server";

export default async function DashboardPage() {
  const session = await requireUser();
  const client = await createServerApiClient();
  const [entitlementsResult, notificationsResult] = await Promise.all([
    client.GET("/entitlements").catch(() => null),
    client.GET("/notifications", { params: { query: { page: 1 } } }).catch(() => null),
  ]);
  const entitlements = entitlementsResult?.data;
  const notifications = notificationsResult?.data;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <PageHeading
        eyebrow="Workspace"
        title={`Good to see you, ${session.user.name}.`}
        description="This view renders only what the server returns for the current session."
      />

      <section
        className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Account summary"
      >
        <Summary label="Session" value="Active" icon={ShieldCheck} tone="success" />
        <Summary
          label="Current plan"
          value={entitlements?.planName ?? "Unavailable"}
          icon={CircleDollarSign}
        />
        <Summary
          label="Capabilities"
          value={
            entitlements
              ? String(entitlements.entitlements.filter((item) => item.enabled).length)
              : "Unavailable"
          }
          icon={CheckCircle2}
        />
        <Summary
          label="Notifications"
          value={notifications ? String(notifications.total) : "Unavailable"}
          icon={AlertCircle}
        />
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section aria-labelledby="entitlements-heading">
          <div className="flex items-center justify-between">
            <h2 id="entitlements-heading" className="text-lg font-semibold">
              Entitlements
            </h2>
            <Badge>Server calculated</Badge>
          </div>
          <div className="divide-line border-line mt-3 divide-y border-y">
            {entitlements?.entitlements.length ? (
              entitlements.entitlements.map((item) => (
                <div key={item.key} className="grid grid-cols-[1fr_auto] gap-4 py-4 text-sm">
                  <div>
                    <p className="font-semibold">{item.key}</p>
                    <p className="text-muted mt-1">
                      {item.limit === undefined
                        ? "No displayed limit"
                        : `${item.used ?? 0} of ${item.limit} used`}
                    </p>
                  </div>
                  <Badge tone={item.enabled ? "success" : "neutral"}>
                    {item.enabled ? "Available" : "Unavailable"}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-muted py-8 text-sm">
                Connect the NestJS entitlements endpoint to populate this section.
              </p>
            )}
          </div>
        </section>

        <Panel>
          <h2 className="text-lg font-semibold">Integration state</h2>
          <dl className="mt-5 grid gap-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Session authority</dt>
              <dd>NestJS</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Credential storage</dt>
              <dd>HttpOnly cookie</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Contract</dt>
              <dd>OpenAPI</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Offline data</dt>
              <dd>Public shell only</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </main>
  );
}

function Summary({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof ShieldCheck;
  tone?: "success";
}) {
  return (
    <div className="border-line-strong bg-surface border-s-2 px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted text-sm">{label}</span>
        <Icon
          className={tone === "success" ? "text-success size-4" : "text-faint size-4"}
          aria-hidden="true"
        />
      </div>
      <p className="mt-3 truncate text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
