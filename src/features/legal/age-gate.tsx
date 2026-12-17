"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function AgeGate() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/age-confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmed: true }),
      });
      if (!response.ok) throw new Error("Không thể lưu xác nhận. Vui lòng thử lại.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể lưu xác nhận.");
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[65dvh] place-items-center bg-white px-5 py-10">
      <div className="w-full max-w-xl">
        <p className="text-muted text-sm">Asianature · Xác nhận truy cập</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          Bạn đã đủ 18 tuổi?
        </h1>
        <p className="text-muted mt-5 text-base leading-7">
          Trang chỉ dành cho người trưởng thành. Khi tiếp tục, bạn xác nhận tuân thủ pháp luật tại
          nơi mình sinh sống và các nguyên tắc sử dụng Internet an toàn.
        </p>
        <ul className="text-muted mt-5 grid gap-2 text-sm leading-6">
          <li>Không chấp nhận nội dung có trẻ vị thành niên hoặc không có sự đồng thuận.</li>
          <li>Không mại dâm, môi giới tình dục, mua bán người, ép buộc hoặc bóc lột.</li>
          <li>Không lừa đảo, mạo danh hoặc sử dụng tài nguyên cho hành vi trái pháp luật.</li>
        </ul>
        <p className="text-muted mt-5 text-xs leading-5">
          Xem đầy đủ tại{" "}
          <Link href="/safety" className="text-ink underline">
            Nguyên tắc an toàn
          </Link>{" "}
          và{" "}
          <Link href="/terms" className="text-ink underline">
            Điều khoản sử dụng
          </Link>
          .
        </p>
        {error ? (
          <p className="text-danger mt-4 text-sm" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={pending}
            className="bg-ink text-canvas min-h-12 px-6 text-sm font-semibold active:scale-[0.96] disabled:opacity-50"
          >
            {pending ? "Đang xác nhận…" : "Tôi đủ 18 tuổi và đồng ý"}
          </button>
          <Link
            href="/safety"
            className="bg-subtle min-h-12 content-center px-6 text-sm font-semibold"
          >
            Xem quy tắc an toàn
          </Link>
        </div>
      </div>
    </main>
  );
}
