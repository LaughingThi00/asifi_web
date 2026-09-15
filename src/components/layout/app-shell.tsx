import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, CreditCard, Images, LayoutDashboard, UserRound } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/config/site";
import { LogoutButton } from "@/features/auth/components/logout-button";
import type { Session } from "@/features/auth/server/session";

const mobileNavigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/account/billing", label: "Billing", icon: CreditCard },
  { href: "/account/media", label: "Media", icon: Images },
  { href: "/account/notifications", label: "Alerts", icon: Bell },
  { href: "/account/profile", label: "Profile", icon: UserRound },
];

export function AppShell({ session, children }: { session: Session; children: ReactNode }) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="border-line bg-surface hidden min-h-dvh border-e p-4 md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <Link
          href="/dashboard"
          prefetch={false}
          className="flex min-h-11 items-center gap-2 px-2 font-semibold"
        >
          <BrandMark />
          Web Base
        </Link>
        <nav className="mt-8 grid gap-1" aria-label="Application navigation">
          {siteConfig.navigation.account.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className="text-muted hover:bg-subtle hover:text-ink flex min-h-11 items-center rounded-md px-3 text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {session.isAdmin ? (
          <Link
            href="/admin"
            prefetch={false}
            className="border-line hover:bg-subtle mt-4 flex min-h-11 items-center rounded-md border px-3 text-sm font-semibold"
          >
            Open admin
          </Link>
        ) : null}
        <div className="border-line mt-auto border-t pt-4">
          <p className="truncate px-2 text-sm font-semibold">{session.user.name}</p>
          <p className="text-muted truncate px-2 text-xs">{session.user.email}</p>
          <div className="mt-2">
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="min-w-0 pb-24 md:pb-0">
        <header className="safe-top border-line bg-canvas/95 sticky top-0 z-30 flex min-h-16 items-center border-b px-4 backdrop-blur-sm sm:px-6 md:justify-end">
          <Link
            href="/dashboard"
            prefetch={false}
            className="flex min-h-11 items-center gap-2 font-semibold md:hidden"
          >
            <BrandMark />
            Web Base
          </Link>
          <div className="ms-auto flex items-center gap-2">
            <ThemeToggle />
            <div className="md:hidden">
              <LogoutButton />
            </div>
          </div>
        </header>
        {children}
      </div>

      <nav
        className="safe-bottom border-line bg-raised/95 fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t px-1 pt-1 backdrop-blur md:hidden"
        aria-label="Mobile application navigation"
      >
        {mobileNavigation.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            prefetch={false}
            className="text-muted active:bg-subtle flex min-h-14 flex-col items-center justify-center gap-1 rounded-sm text-[0.68rem] font-medium"
          >
            <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
