import Link from "next/link";
import { PageHeading } from "@/components/layout/page-heading";
import { Badge } from "@/components/ui/badge";
import { createServerApiClient } from "@/lib/api/server";

export default async function AdminResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; status?: string }>;
}) {
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const client = await createServerApiClient();
  const response = await client
    .GET("/admin/resources", {
      params: {
        query: {
          page: String(page),
          query: query.query ?? "",
          status: query.status ?? "",
          category: "",
        },
      },
    })
    .catch(() => null);
  const data = response?.data;
  return (
    <main className="mx-auto max-w-[90rem] px-5 py-8 sm:px-8 lg:px-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <PageHeading
          eyebrow="Nội dung"
          title="Tài nguyên"
          description="Tạo bài, tải preview lên GCS và kiểm soát xuất bản."
        />
        <Link
          href="/admin/resources/new"
          className="bg-ink text-canvas inline-flex min-h-11 items-center px-5 text-sm font-semibold"
        >
          Tạo tài nguyên
        </Link>
      </div>
      <form role="search" className="mt-8 grid gap-2 sm:grid-cols-[minmax(14rem,26rem)_auto_auto]">
        <label htmlFor="admin-resource-query" className="sr-only">
          Tìm tài nguyên
        </label>
        <input
          id="admin-resource-query"
          name="query"
          defaultValue={query.query}
          placeholder="Tên hoặc mã tài nguyên"
          className="bg-subtle min-h-11 px-4 text-sm outline-none focus-visible:ring-2"
        />
        <select
          name="status"
          defaultValue={query.status ?? ""}
          aria-label="Lọc trạng thái"
          className="bg-subtle min-h-11 px-4 text-sm outline-none focus-visible:ring-2"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="draft">Bản nháp</option>
          <option value="published">Đã xuất bản</option>
          <option value="archived">Đã lưu trữ</option>
        </select>
        <button className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold">Lọc</button>
      </form>
      <div className="mt-7 grid gap-2">
        {data?.items.map((item) => (
          <Link
            key={item.id}
            href={`/admin/resources/${encodeURIComponent(item.id)}`}
            className="bg-subtle grid min-h-20 gap-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_10rem_8rem] sm:items-center"
          >
            <span>
              <span className="block font-semibold">{item.title}</span>
              <span className="text-muted mt-1 block font-mono text-xs">
                {item.code} · {item.media.length} media
              </span>
            </span>
            <span className="text-muted text-sm capitalize">{item.category}</span>
            <Badge
              tone={
                item.status === "published"
                  ? "success"
                  : item.status === "archived"
                    ? "neutral"
                    : "warning"
              }
            >
              {item.status}
            </Badge>
          </Link>
        ))}
        {!data?.items.length ? (
          <p className="bg-subtle p-8 text-center text-sm">Chưa có tài nguyên.</p>
        ) : null}
      </div>
      {data && data.totalPages > 1 ? (
        <nav className="mt-6 flex items-center justify-between" aria-label="Phân trang tài nguyên">
          {page > 1 ? (
            <Link
              href={{ pathname: "/admin/resources", query: { ...query, page: page - 1 } }}
              className="bg-subtle px-4 py-3 text-sm"
            >
              Trang trước
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted text-sm">
            Trang {data.page} / {data.totalPages}
          </span>
          {page < data.totalPages ? (
            <Link
              href={{ pathname: "/admin/resources", query: { ...query, page: page + 1 } }}
              className="bg-subtle px-4 py-3 text-sm"
            >
              Trang sau
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </main>
  );
}
