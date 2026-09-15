import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/layout/page-heading";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { getAdminModule } from "@/config/admin";
import { createServerApiClient } from "@/lib/api/server";

export default async function AdminModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{ query?: string; page?: string }>;
}) {
  const [{ module: slug }, query] = await Promise.all([params, searchParams]);
  const moduleConfig = getAdminModule(slug);
  if (!moduleConfig) notFound();
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const userQuery = { page, ...(query.query ? { query: query.query } : {}) };
  const userResult =
    slug === "users"
      ? await (
          await createServerApiClient()
        )
          .GET("/admin/users", { params: { query: userQuery } })
          .catch(() => null)
      : null;
  const users = userResult?.data;

  return (
    <main className="mx-auto max-w-[90rem] px-4 py-7 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Admin module"
        title={moduleConfig.label}
        description={moduleConfig.description}
      />
      <form role="search" className="mt-7 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="admin-search" className="sr-only">
          Search {moduleConfig.label}
        </label>
        <input
          id="admin-search"
          name="query"
          defaultValue={query.query}
          placeholder={`Search ${moduleConfig.label.toLowerCase()}`}
          className="border-line-strong bg-surface min-h-11 flex-1 rounded-md border px-3 text-base sm:max-w-md sm:text-sm"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>
      <div className="mt-5">
        <DataTable
          caption={`${moduleConfig.label} records`}
          columns={moduleConfig.columns}
          emptyMessage={
            slug === "users" && !userResult
              ? "The users endpoint is unavailable."
              : "The server has not returned records for this module."
          }
        >
          {users?.items.map((user) => (
            <tr key={user.id} className="border-line border-t">
              <td className="px-4 py-3">
                <Link
                  href={`/admin/users/${encodeURIComponent(user.id)}`}
                  prefetch={false}
                  className="font-semibold hover:underline"
                >
                  {user.name}
                </Link>
                <span className="text-muted mt-1 block text-xs">{user.email}</span>
              </td>
              <td className="px-4 py-3 capitalize">{user.status}</td>
              <td className="px-4 py-3 tabular-nums">
                {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                  new Date(user.createdAt),
                )}
              </td>
              <td className="px-4 py-3">
                <Button asChild size="sm" variant="quiet">
                  <Link href={`/admin/users/${encodeURIComponent(user.id)}`} prefetch={false}>
                    Review
                  </Link>
                </Button>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>
      {users ? (
        <nav className="mt-4 flex items-center justify-between" aria-label="Pagination">
          <Button asChild size="sm" variant="secondary">
            <Link
              href={{
                pathname: `/admin/${slug}`,
                query: { ...query, page: Math.max(1, page - 1) },
              }}
              prefetch={false}
              aria-disabled={page === 1}
            >
              Previous
            </Link>
          </Button>
          <p className="text-muted text-sm tabular-nums">
            Page {users.page} · {users.total} records
          </p>
          <Button asChild size="sm" variant="secondary">
            <Link
              href={{ pathname: `/admin/${slug}`, query: { ...query, page: page + 1 } }}
              prefetch={false}
            >
              Next
            </Link>
          </Button>
        </nav>
      ) : null}
    </main>
  );
}
