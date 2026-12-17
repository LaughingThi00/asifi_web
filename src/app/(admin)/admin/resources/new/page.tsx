import Link from "next/link";
import { CreateResourceForm } from "@/features/admin/resource-admin-forms";

export default function NewResourcePage() {
  return (
    <main className="mx-auto max-w-[90rem] px-5 py-8 sm:px-8 lg:px-12">
      <Link href="/admin/resources" className="text-muted text-sm hover:underline">
        ← Tài nguyên
      </Link>
      <h1 className="mt-5 text-4xl font-semibold tracking-[-0.04em]">Tạo tài nguyên</h1>
      <p className="text-muted mt-2 text-sm">
        Mã ASN sẽ được tạo tự động. Bài luôn bắt đầu ở trạng thái nháp.
      </p>
      <div className="mt-8">
        <CreateResourceForm />
      </div>
    </main>
  );
}
