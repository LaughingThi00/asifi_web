import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";

export function MarketingFooter() {
  return (
    <footer className="border-line border-t">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <div className="flex items-center gap-2 font-semibold">
            <BrandMark /> Web Base
          </div>
          <p className="text-muted mt-3 max-w-md text-sm">
            Frontend structure, not frontend authority. Connect it to a NestJS server before
            shipping a product.
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm" aria-label="Footer navigation">
          <Link href="/features" className="hover:underline">
            Features
          </Link>
          <Link href="/contact" className="hover:underline">
            Contact
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
