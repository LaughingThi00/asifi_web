import type { Metadata } from "next";
import { ContactForm } from "@/features/contact/contact-form";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Liên hệ",
  path: "/contact",
  noIndex: true,
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ resource?: string | string[] }>;
}) {
  const value = (await searchParams).resource;
  const resourceCode = Array.isArray(value) ? value[0] : value;
  const initialResourceCode = /^ASN-[0-9]{6}$/i.test(resourceCode ?? "")
    ? resourceCode!.toUpperCase()
    : "";
  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-12">
      <header>
        <p className="text-muted text-sm">Liên hệ admin</p>
        <h1 className="balanced mt-4 text-5xl font-semibold tracking-[-0.05em] sm:text-6xl">
          Gửi đúng mã.
          <br />
          Viết thật ngắn.
        </h1>
        <p className="pretty text-muted mt-5 max-w-md leading-7">
          Cho admin biết mã tài nguyên và cách phản hồi. Không gửi thông tin nhạy cảm, giấy tờ tùy
          thân hoặc dữ liệu thanh toán.
        </p>
        <div className="mt-8 text-sm">
          <p className="text-muted">Liên hệ trực tiếp</p>
          {siteConfig.contact.supportEmail === "admin@example.com" ? (
            <p className="mt-2">Dùng biểu mẫu để gửi lời nhắn.</p>
          ) : (
            <a
              href={`mailto:${siteConfig.contact.supportEmail}`}
              className="mt-2 block font-semibold hover:underline"
            >
              {siteConfig.contact.supportEmail}
            </a>
          )}
          {siteConfig.contact.directUrl ? (
            <a
              href={siteConfig.contact.directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block font-semibold hover:underline"
            >
              Kênh liên hệ khác ↗
            </a>
          ) : null}
        </div>
      </header>
      <section className="max-w-xl">
        <ContactForm initialResourceCode={initialResourceCode} />
      </section>
    </main>
  );
}
