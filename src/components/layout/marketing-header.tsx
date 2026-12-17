import Link from "next/link";
import { Menu } from "lucide-react";
import { siteConfig } from "@/config/site";

export function MarketingHeader() {
  return (
    <header className="safe-top bg-canvas sticky top-0 z-30">
      <div className="mx-auto flex min-h-18 max-w-[90rem] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="min-h-11 content-center text-lg font-semibold tracking-[-0.03em]">
          {siteConfig.name}
        </Link>
        <nav className="ms-auto hidden items-center gap-7 md:flex" aria-label="Điều hướng chính">
          {siteConfig.navigation.marketing.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted hover:text-ink py-3 text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <details className="group relative ms-auto md:hidden">
          <summary
            className="text-muted flex size-11 cursor-pointer list-none items-center justify-center"
            aria-label="Mở điều hướng"
          >
            <Menu className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </summary>
          <nav
            className="bg-canvas absolute end-0 top-11 grid w-48 py-3 shadow-[0_18px_44px_oklch(0_0_0/0.08)]"
            aria-label="Điều hướng di động"
          >
            {siteConfig.navigation.marketing.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:bg-subtle min-h-11 content-center px-5 text-sm"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
