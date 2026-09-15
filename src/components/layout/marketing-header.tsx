import Link from "next/link";
import { Menu } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function MarketingHeader() {
  return (
    <header className="safe-top border-line bg-canvas/95 sticky top-0 z-30 border-b backdrop-blur-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 font-semibold"
          aria-label={`${siteConfig.name} home`}
        >
          <BrandMark />
          <span>{siteConfig.name}</span>
        </Link>
        <nav className="ms-auto hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {siteConfig.navigation.marketing.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted hover:bg-subtle hover:text-ink inline-flex min-h-11 items-center rounded-md px-3 text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1 md:ms-2">
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/signup">Start building</Link>
          </Button>
          <details className="group relative md:hidden">
            <summary
              className="text-muted hover:bg-subtle hover:text-ink flex size-11 cursor-pointer list-none items-center justify-center rounded-md"
              aria-label="Open navigation"
            >
              <Menu aria-hidden="true" />
            </summary>
            <nav
              className="border-line bg-raised absolute end-0 top-12 w-56 rounded-md border p-2 shadow-[var(--shadow-high)]"
              aria-label="Mobile navigation"
            >
              {siteConfig.navigation.marketing.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:bg-subtle flex min-h-11 items-center rounded-sm px-3 text-sm"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/login"
                className="hover:bg-subtle flex min-h-11 items-center rounded-sm px-3 text-sm"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="bg-accent text-accent-ink mt-1 flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold"
              >
                Start building
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
