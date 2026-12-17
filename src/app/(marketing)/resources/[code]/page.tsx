import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AgeGate } from "@/features/legal/age-gate";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ResourceMediaItem, categoryLabels } from "@/features/resources/resource-media";
import { createServerApiClient } from "@/lib/api/server";
import { createPageMetadata } from "@/lib/seo/metadata";

const getResource = cache(async (code: string) => {
  const client = await createServerApiClient();
  const response = await client
    .GET("/resources/{code}", { params: { path: { code } } })
    .catch(() => null);
  return response?.data;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const resource = await getResource(code);
  if (!resource)
    return createPageMetadata({
      title: "Không tìm thấy tài nguyên",
      path: `/resources/${code}`,
      noIndex: true,
    });
  return createPageMetadata({
    title: resource.title,
    description: resource.excerpt,
    path: `/resources/${resource.code}`,
  });
}

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  if ((await cookies()).get("asianature_adult")?.value !== "1") return <AgeGate />;
  const { code } = await params;
  const resource = await getResource(code);
  if (!resource) notFound();

  return (
    <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12">
      <Link href="/" className="text-muted text-sm hover:underline">
        ← Bộ sưu tập
      </Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid gap-8 sm:grid-cols-2">
          {resource.media.map((item, index) => (
            <ResourceMediaItem key={item.mediaId} resource={resource} index={index} />
          ))}
        </div>
        <aside className="lg:sticky lg:top-26">
          <p className="text-muted flex items-center justify-between text-xs">
            <span>{categoryLabels[resource.category]}</span>
            <span className="font-mono">{resource.code}</span>
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.045em]">{resource.title}</h1>
          <p className="text-muted mt-5 leading-7">{resource.excerpt}</p>
          <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2">
            {resource.tags.map((tag) => (
              <Link
                key={tag}
                href={{ pathname: "/", query: { tag } }}
                className="text-muted hover:text-ink text-sm"
              >
                #{tag}
              </Link>
            ))}
          </div>
          <div className="bg-subtle mt-8 p-5">
            <p className="text-sm font-semibold">Quan tâm bản đầy đủ?</p>
            <p className="text-muted mt-2 text-sm leading-6">
              Liên hệ admin và cung cấp mã{" "}
              <strong className="text-ink font-mono">{resource.code}</strong>. Asianature không môi
              giới dịch vụ tình dục hoặc hoạt động trái pháp luật.
            </p>
            <Link
              href={{ pathname: "/contact", query: { resource: resource.code } }}
              className="bg-ink text-canvas mt-5 inline-flex min-h-11 items-center px-5 text-sm font-semibold"
            >
              Liên hệ admin
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
