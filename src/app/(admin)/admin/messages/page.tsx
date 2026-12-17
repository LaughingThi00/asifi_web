import { PageHeading } from "@/components/layout/page-heading";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ResolveMessageForm } from "@/features/admin/resolve-message-form";
import { createServerApiClient } from "@/lib/api/server";

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; status?: string }>;
}) {
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const client = await createServerApiClient();
  const response = await client
    .GET("/admin/messages", {
      params: {
        query: { page: String(page), query: query.query ?? "", status: query.status ?? "pending" },
      },
    })
    .catch(() => null);
  const data = response?.data;
  return (
    <main className="mx-auto max-w-[90rem] px-5 py-8 sm:px-8 lg:px-12">
      <PageHeading
        eyebrow="Inbox"
        title="Tin nhắn"
        description="Yêu cầu liên hệ được lưu trong MongoDB và gửi thông báo tới admin."
      />
      <form role="search" className="mt-8 grid gap-2 sm:grid-cols-[minmax(14rem,26rem)_auto_auto]">
        <label htmlFor="message-query" className="sr-only">
          Tìm tin nhắn
        </label>
        <input
          id="message-query"
          name="query"
          defaultValue={query.query}
          placeholder="Email, tên hoặc mã tài nguyên"
          className="bg-subtle min-h-11 px-4 text-sm outline-none focus-visible:ring-2"
        />
        <select
          name="status"
          defaultValue={query.status ?? "pending"}
          aria-label="Trạng thái tin nhắn"
          className="bg-subtle min-h-11 px-4 text-sm outline-none focus-visible:ring-2"
        >
          <option value="pending">Đang chờ</option>
          <option value="resolved">Đã xử lý</option>
          <option value="">Tất cả</option>
        </select>
        <button className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold">Lọc</button>
      </form>
      <div className="mt-7 grid gap-3">
        {data?.items.map((item) => (
          <article key={item.id} className="bg-subtle min-w-0 p-5 [overflow-wrap:anywhere] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{item.name}</h2>
                <a
                  href={`mailto:${item.email}`}
                  className="text-muted mt-1 block text-sm hover:underline"
                >
                  {item.email}
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs">{item.resourceCode ?? "Không có mã"}</span>
                <Badge tone={item.status === "resolved" ? "success" : "warning"}>
                  {item.status}
                </Badge>
              </div>
            </div>
            <p className="mt-5 max-w-3xl text-sm leading-6 whitespace-pre-wrap">{item.message}</p>
            <p className="text-faint mt-4 text-xs">
              {new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(
                new Date(item.createdAt),
              )}
            </p>
            {item.status === "pending" ? (
              <ResolveMessageForm messageId={item.id} />
            ) : item.resolutionNote ? (
              <p className="text-muted mt-4 text-sm">Xử lý: {item.resolutionNote}</p>
            ) : null}
          </article>
        ))}
        {!data?.items.length ? (
          <p className="bg-subtle p-8 text-center text-sm">Không có tin nhắn trong bộ lọc này.</p>
        ) : null}
      </div>
      {data && data.totalPages > 1 ? (
        <nav className="mt-6 flex items-center justify-between" aria-label="Phân trang tin nhắn">
          {data.page > 1 ? (
            <Link
              href={{ pathname: "/admin/messages", query: { ...query, page: data.page - 1 } }}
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
          {data.page < data.totalPages ? (
            <Link
              href={{ pathname: "/admin/messages", query: { ...query, page: data.page + 1 } }}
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
