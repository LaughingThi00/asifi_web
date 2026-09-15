import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Menu, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { adminModules } from "@/config/admin";
import type { Session } from "@/features/auth/server/session";

export function AdminShell({ session, children }: { session: Session; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="border-line bg-surface hidden h-dvh border-e lg:sticky lg:top-0 lg:flex lg:flex-col">
        <div className="border-line border-b p-4">
          <Link
            href="/admin"
            prefetch={false}
            className="flex min-h-11 items-center gap-2 font-semibold"
          >
            <BrandMark />
            <span>Admin</span>
            <ShieldCheck className="text-accent ms-auto size-4" aria-hidden="true" />
          </Link>
        </div>
        <nav className="grid min-h-0 flex-1 gap-0.5 overflow-y-auto p-3" aria-label="Admin modules">
          <Link
            href="/admin"
            prefetch={false}
            className="hover:bg-subtle flex min-h-10 items-center rounded-sm px-3 text-sm font-semibold"
          >
            Dashboard
          </Link>
          {adminModules.map(({ slug, label, icon: Icon }) => (
            <Link
              key={slug}
              href={`/admin/${slug}`}
              prefetch={false}
              className="text-muted hover:bg-subtle hover:text-ink flex min-h-10 items-center gap-2 rounded-sm px-3 text-sm"
            >
              <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-line border-t p-3">
          <Link
            href="/dashboard"
            prefetch={false}
            className="hover:bg-subtle flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Return to app
          </Link>
          <p className="text-muted truncate px-3 pt-2 text-xs">{session.user.email}</p>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="safe-top border-line bg-canvas/95 sticky top-0 z-30 flex min-h-16 items-center border-b px-4 backdrop-blur-sm sm:px-6 lg:justify-end">
          <details className="group relative lg:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold">
              <Menu aria-hidden="true" />
              Admin menu
            </summary>
            <nav
              className="border-line bg-raised absolute start-0 top-12 max-h-[70dvh] w-64 overflow-y-auto rounded-md border p-2 shadow-[var(--shadow-high)]"
              aria-label="Mobile admin modules"
            >
              <Link
                href="/admin"
                prefetch={false}
                className="hover:bg-subtle flex min-h-11 items-center rounded-sm px-3 font-semibold"
              >
                Dashboard
              </Link>
              {adminModules.map(({ slug, label }) => (
                <Link
                  key={slug}
                  href={`/admin/${slug}`}
                  prefetch={false}
                  className="hover:bg-subtle flex min-h-11 items-center rounded-sm px-3 text-sm"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </details>
          <div className="ms-auto">
            <ThemeToggle />
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
