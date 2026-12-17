import Link from "next/link";
import { ArrowRight, Images, Mail, Users } from "lucide-react";
import { PageHeading } from "@/components/layout/page-heading";
import { createServerApiClient } from "@/lib/api/server";

export default async function AdminDashboardPage() {
  const client = await createServerApiClient();
  const [overview, resources, messages] = await Promise.all([
    client.GET("/admin/overview").catch(() => null),
    client
      .GET("/admin/resources", {
        params: { query: { page: "1", query: "", status: "", category: "" } },
      })
      .catch(() => null),
    client
      .GET("/admin/messages", { params: { query: { page: "1", query: "", status: "pending" } } })
      .catch(() => null),
  ]);

  return (
    <main className="mx-auto max-w-[90rem] px-5 py-8 sm:px-8 lg:px-12">
      <PageHeading
        eyebrow="Vận hành"
        title="Tổng quan"
        description="Tài nguyên, yêu cầu liên hệ và trạng thái hệ thống."
      />
      <section className="mt-8 grid gap-3 sm:grid-cols-3" aria-label="Tổng quan vận hành">
        <Metric
          label="Tài nguyên"
          value={resources?.data?.total}
          icon={Images}
          href="/admin/resources"
        />
        <Metric
          label="Tin nhắn đang chờ"
          value={messages?.data?.total}
          icon={Mail}
          href="/admin/messages?status=pending"
        />
        <Metric
          label="Tài khoản hoạt động"
          value={overview?.data?.activeUsers}
          icon={Users}
          href="/admin/users"
        />
      </section>
      <section className="mt-12 grid gap-3 sm:grid-cols-2">
        <Link
          href="/admin/resources/new"
          className="bg-ink text-canvas flex min-h-20 items-center justify-between px-5 font-semibold"
        >
          Tạo tài nguyên mới <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href="/admin/messages?status=pending"
          className="bg-subtle flex min-h-20 items-center justify-between px-5 font-semibold"
        >
          Xử lý tin nhắn <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: number | undefined;
  icon: typeof Images;
  href: string;
}) {
  return (
    <Link href={href} className="bg-subtle p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted text-sm">{label}</p>
        <Icon className="text-faint size-4" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <p className="mt-4 text-3xl font-semibold tabular-nums">{value ?? "—"}</p>
    </Link>
  );
}
