import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Điều khoản sử dụng",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Điều khoản sử dụng"
      summary="Bản dự thảo. Thông tin đơn vị vận hành và điều khoản áp dụng sẽ được bổ sung trước khi phát hành."
    >
      <section>
        <h2>Điều kiện truy cập</h2>
        <p>Bạn phải từ đủ 18 tuổi và tuân thủ pháp luật áp dụng tại nơi truy cập.</p>
      </section>
      <section>
        <h2>Hành vi bị cấm</h2>
        <p>
          Cấm mại dâm, môi giới tình dục, mua bán người, lừa đảo, nội dung không đồng thuận và mọi
          hành vi trái pháp luật. Xem thêm{" "}
          <a href="/safety" className="underline">
            nguyên tắc an toàn
          </a>
          .
        </p>
      </section>
      <section>
        <h2>Liên hệ về tài nguyên</h2>
        <p>
          Dùng mã tài nguyên để hỏi admin về bản đầy đủ. Website tiếp nhận lời nhắn và không xử lý
          thanh toán.
        </p>
      </section>
      <section>
        <h2>Quyền đối với nội dung</h2>
        <p>
          Không sử dụng lại preview khi chưa được cấp quyền. Dùng trang liên hệ để báo cáo nội dung
          hoặc yêu cầu gỡ, kèm mã tài nguyên nếu có.
        </p>
      </section>
    </LegalPage>
  );
}
