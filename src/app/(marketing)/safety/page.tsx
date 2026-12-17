import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Nguyên tắc an toàn",
  path: "/safety",
});

const rules = [
  [
    "Chỉ người trưởng thành",
    "Mọi người xuất hiện trong tài nguyên phải từ 18 tuổi, có năng lực đồng thuận và đã đồng ý với việc ghi hình, lưu trữ và phân phối.",
  ],
  [
    "Không bóc lột",
    "Nghiêm cấm trẻ vị thành niên, nội dung không đồng thuận, ép buộc, mua bán người, quấy rối, tống tiền hoặc khai thác người dễ bị tổn thương.",
  ],
  [
    "Không môi giới tình dục",
    "Asianature không đăng tin, chào mời, dàn xếp hay thu tiền cho mại dâm hoặc bất kỳ dịch vụ tình dục nào.",
  ],
  [
    "Không lừa đảo",
    "Không mạo danh, phát tán mã độc, thu thập giấy tờ hoặc dữ liệu thanh toán, hứa hẹn sai sự thật hay dùng tài nguyên để gây thiệt hại.",
  ],
  [
    "Tôn trọng pháp luật",
    "Người truy cập phải tuân thủ pháp luật tại nơi mình sinh sống. Nội dung có dấu hiệu vi phạm sẽ bị ẩn và xử lý theo quy trình kiểm duyệt.",
  ],
] as const;

export default function SafetyPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="text-muted text-sm">Asianature · An toàn</p>
      <h1 className="balanced mt-4 text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">
        Không thỏa hiệp
        <br />
        với sự bóc lột.
      </h1>
      <p className="text-muted mt-6 max-w-2xl leading-7">
        Những nguyên tắc này áp dụng cho người đăng tải, quản trị viên, khách truy cập và mọi trao
        đổi bắt nguồn từ nền tảng.
      </p>
      <div className="mt-14 grid gap-10 sm:grid-cols-2">
        {rules.map(([title, copy]) => (
          <section key={title}>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em]">{title}</h2>
            <p className="text-muted mt-3 text-sm leading-6">{copy}</p>
          </section>
        ))}
      </div>
      <p className="text-muted mt-8 text-sm">
        Tham khảo{" "}
        <a
          className="underline"
          href="https://treaties.un.org/Pages/showDetails.aspx?objid=0800000280051ba9"
        >
          Nghị định thư của Liên Hợp Quốc về phòng, chống mua bán người
        </a>{" "}
        và{" "}
        <a className="underline" href="https://consumer.ftc.gov/articles/how-avoid-scam">
          hướng dẫn tránh lừa đảo của FTC
        </a>
        .
      </p>
      <div className="bg-subtle mt-14 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Cần báo cáo?</h2>
        <p className="text-muted mt-2 max-w-2xl text-sm leading-6">
          Gửi mã tài nguyên và mô tả ngắn. Nếu có nguy cơ tức thời, hãy liên hệ cơ quan chức năng
          tại địa phương trước.
        </p>
        <Link
          href="/contact"
          className="bg-ink text-canvas mt-5 inline-flex min-h-11 items-center px-5 text-sm font-semibold"
        >
          Liên hệ admin
        </Link>
      </div>
    </main>
  );
}
