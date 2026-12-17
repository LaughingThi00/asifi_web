import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceEditor } from "@/features/admin/resource-admin-forms";
import { createServerApiClient } from "@/lib/api/server";

export default async function ResourceAdminDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await createServerApiClient();
  const response = await client
    .GET("/admin/resources/{resourceId}", { params: { path: { resourceId: id } } })
    .catch(() => null);
  const resource = response?.data;
  if (!resource) notFound();
  return (
    <main className="mx-auto max-w-[90rem] px-5 py-8 sm:px-8 lg:px-12">
      <Link href="/admin/resources" className="text-muted text-sm hover:underline">
        ← Tài nguyên
      </Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted font-mono text-xs">{resource.code}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">{resource.title}</h1>
        </div>
        {resource.status === "published" ? (
          <Link href={`/resources/${resource.code}`} target="_blank" className="text-sm underline">
            Xem bài public ↗
          </Link>
        ) : null}
      </div>
      <div className="mt-10">
        <ResourceEditor resource={resource} />
      </div>
    </main>
  );
}
