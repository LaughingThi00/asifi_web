import Link from "next/link";
import { cookies } from "next/headers";
import { AgeGate } from "@/features/legal/age-gate";
import { ResourcePreview, categoryLabels } from "@/features/resources/resource-media";
import { createServerApiClient } from "@/lib/api/server";

type SearchParams = {
  page?: string | string[];
  query?: string | string[];
  category?: string | string[];
  tag?: string | string[];
};

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  if ((await cookies()).get("asianature_adult")?.value !== "1") return <AgeGate />;
  const raw = await searchParams;
  const page = single(raw.page) ?? "1";
  const query = single(raw.query) ?? "";
  const category = single(raw.category) ?? "";
  const tag = single(raw.tag) ?? "";
  const client = await createServerApiClient();
  const response = await client
    .GET("/resources", {
      params: { query: { page, query, category, tag } },
    })
    .catch(() => null);
  const data = response?.data;
  const hrefForPage = (nextPage: number) => ({
    pathname: "/",
    query: {
      ...(query ? { query } : {}),
      ...(category ? { category } : {}),
      ...(tag ? { tag } : {}),
      page: nextPage,
    },
  });

  return (
    <main>
      <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-10 sm:px-8 sm:pt-18 lg:px-12">
        <p className="text-muted text-sm">Hình ảnh · Video · Người trưởng thành</p>
        <h1 className="balanced mt-3 max-w-4xl text-[clamp(2.3rem,9vw,6rem)] leading-[1.04] font-semibold tracking-[-0.055em]">
          Nét đẹp châu Á,
          <br />
          được tuyển chọn.
        </h1>
        <p className="text-muted pretty mt-6 max-w-2xl leading-7">
          Preview được che danh tính. Muốn trao đổi về bản đầy đủ, hãy ghi lại mã tài nguyên và liên
          hệ trực tiếp với admin.
        </p>
      </section>

      <section
        className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-12"
        aria-labelledby="catalog-title"
      >
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="catalog-title" className="text-xl font-semibold tracking-[-0.025em]">
              Bộ sưu tập
            </h2>
            <p className="text-muted mt-1 text-sm">
              {data ? `${data.total} tài nguyên` : "Không thể tải dữ liệu lúc này"}
            </p>
          </div>
          <form role="search" className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(12rem,22rem)_auto_auto]">
            <label className="sr-only" htmlFor="resource-query">
              Tìm theo từ khóa hoặc mã
            </label>
            <input
              id="resource-query"
              name="query"
              defaultValue={query}
              placeholder="Từ khóa hoặc ASN-000001"
              className="bg-subtle min-h-11 px-4 text-sm outline-none focus-visible:ring-2"
            />
            <label className="sr-only" htmlFor="resource-category">
              Thể loại
            </label>
            <select
              id="resource-category"
              name="category"
              defaultValue={category}
              className="bg-subtle min-h-11 px-4 text-sm outline-none focus-visible:ring-2"
            >
              <option value="">Tất cả thể loại</option>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold active:scale-[0.96]">
              Tìm
            </button>
            {tag ? <input type="hidden" name="tag" value={tag} /> : null}
          </form>
        </div>

        {tag ? (
          <div className="mb-6 flex items-center gap-3 text-sm">
            <span className="text-muted">Đang lọc:</span>
            <span>#{tag}</span>
            <Link
              href={{
                pathname: "/",
                query: { ...(query ? { query } : {}), ...(category ? { category } : {}) },
              }}
              className="text-muted underline"
            >
              Bỏ lọc
            </Link>
          </div>
        ) : null}

        {!data ? (
          <p role="status" className="bg-subtle px-5 py-12 text-center text-sm">
            Chưa tải được bộ sưu tập. Vui lòng thử lại sau.
          </p>
        ) : data.items.length ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.items.map((resource, index) => (
              <ResourcePreview key={resource.id} resource={resource} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="bg-subtle py-20 text-center">
            <p className="font-semibold">Chưa tìm thấy tài nguyên phù hợp.</p>
            <Link href="/" className="text-muted mt-2 inline-block text-sm underline">
              Xem toàn bộ bộ sưu tập
            </Link>
          </div>
        )}

        {data && data.totalPages > 1 ? (
          <nav className="mt-12 flex items-center justify-between" aria-label="Phân trang">
            {data.page > 1 ? (
              <Link
                href={hrefForPage(data.page - 1)}
                className="bg-subtle min-h-11 content-center px-5 text-sm"
              >
                Trang trước
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted text-sm tabular-nums">
              Trang {data.page} / {data.totalPages}
            </span>
            {data.page < data.totalPages ? (
              <Link
                href={hrefForPage(data.page + 1)}
                className="bg-subtle min-h-11 content-center px-5 text-sm"
              >
                Trang sau
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </section>
    </main>
  );
}
