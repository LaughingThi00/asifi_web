import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Quyền riêng tư", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Quyền riêng tư"
      summary="Bản dự thảo mô tả dữ liệu website dùng cho xác nhận truy cập và liên hệ."
    >
      <section>
        <h2>Xác nhận truy cập</h2>
        <p>
          Cookie lưu lựa chọn xác nhận 18+ trong 30 ngày. Bạn có thể xóa cookie trong trình duyệt.
        </p>
      </section>
      <section>
        <h2>Lời nhắn</h2>
        <p>
          Tên hoặc biệt danh, email, mã tài nguyên và lời nhắn được lưu để admin xử lý và phản hồi.
          Bản sao lời nhắn được chuyển qua hệ thống email. Tránh gửi giấy tờ cá nhân, mật khẩu và
          thông tin thanh toán.
        </p>
      </section>
      <section>
        <h2>Chống spam</h2>
        <p>
          Website có thể dùng Cloudflare Turnstile để kiểm tra biểu mẫu khi chức năng này được bật.
        </p>
      </section>
      <section>
        <h2>Yêu cầu về dữ liệu</h2>
        <p>
          Dùng{" "}
          <a href="/contact" className="underline">
            trang liên hệ
          </a>{" "}
          để gửi yêu cầu truy cập, sửa hoặc xóa thông tin đã cung cấp.
        </p>
      </section>
      <section>
        <h2>Thông tin vận hành</h2>
        <p>
          Thông tin về đơn vị vận hành và thời hạn lưu dữ liệu sẽ được công bố cùng bản chính thức.
        </p>
      </section>
    </LegalPage>
  );
}
