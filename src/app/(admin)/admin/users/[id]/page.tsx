import { notFound } from "next/navigation";
import { PageHeading } from "@/components/layout/page-heading";
import { Badge } from "@/components/ui/badge";
import { UserStatusControl } from "@/features/admin/user-status-control";
import { createServerApiClient } from "@/lib/api/server";

export default async function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await createServerApiClient();
  const result = await client
    .GET("/admin/users/{userId}", { params: { path: { userId: id } } })
    .catch(() => null);
  if (!result?.data) notFound();
  const user = result.data;
  return (
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="User detail"
        title={user.name}
        description="Review server-owned identity and access state before taking action."
        actions={<UserStatusControl userId={user.id} currentStatus={user.status} />}
      />
      <section className="border-line mt-8 border-y py-6">
        <dl className="grid gap-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Email</dt>
            <dd className="mt-1 font-semibold">{user.email}</dd>
          </div>
          <div>
            <dt className="text-muted">Status</dt>
            <dd className="mt-1">
              <Badge
                tone={
                  user.status === "active"
                    ? "success"
                    : user.status === "suspended"
                      ? "danger"
                      : "warning"
                }
              >
                {user.status}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-muted">User ID</dt>
            <dd className="mt-1 font-mono break-all">{user.id}</dd>
          </div>
          <div>
            <dt className="text-muted">Created</dt>
            <dd className="mt-1 tabular-nums">
              {new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "short" }).format(
                new Date(user.createdAt),
              )}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
