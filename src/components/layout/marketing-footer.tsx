import Link from "next/link";
import { siteConfig } from "@/config/site";

export function MarketingFooter() {
  return (
    <footer className="bg-subtle mt-20">
      <div className="mx-auto grid max-w-[90rem] gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1fr_auto] lg:px-12">
        <div>
          <p className="font-semibold tracking-[-0.02em]">{siteConfig.name}</p>
          <p className="text-muted mt-2 max-w-xl text-sm">
            Chỉ đăng preview của người trưởng thành có sự đồng thuận. Không môi giới dịch vụ tình
            dục, mua bán người hoặc hoạt động trái pháp luật.
          </p>
        </div>
        <nav
          className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm"
          aria-label="Điều hướng cuối trang"
        >
          <Link href="/safety" className="hover:underline">
            An toàn
          </Link>
          <Link href="/contact" className="hover:underline">
            Liên hệ
          </Link>
          <Link href="/terms" className="hover:underline">
            Điều khoản
          </Link>
          <Link href="/privacy" className="hover:underline">
            Riêng tư
          </Link>
        </nav>
      </div>
    </footer>
  );
}
