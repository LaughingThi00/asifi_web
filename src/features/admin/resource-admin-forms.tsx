"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { SchemaResourceView } from "@/lib/api/generated/schema";
import { config } from "@/config/config";
import { getBrowserApiClient, getCsrfToken } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";

const categories = [
  ["portrait", "Chân dung"],
  ["editorial", "Editorial"],
  ["lifestyle", "Đời thường"],
  ["video", "Video"],
] as const;

const control = "bg-subtle min-h-11 w-full min-w-0 px-4 text-sm outline-none focus-visible:ring-2";

export function CreateResourceForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const result = unwrapApiResult(
        await getBrowserApiClient().POST("/admin/resources", {
          body: {
            title: String(form.get("title") ?? ""),
            excerpt: String(form.get("excerpt") ?? ""),
            category: String(form.get("category") ?? "portrait") as SchemaResourceView["category"],
            tags: String(form.get("tags") ?? "")
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          },
        }),
      );
      router.push(`/admin/resources/${encodeURIComponent(result.id)}`);
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid max-w-2xl gap-5">
      <label className="grid gap-1.5 text-sm font-semibold">
        Tiêu đề
        <input name="title" required minLength={3} maxLength={120} className={control} />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Mô tả ngắn
        <textarea
          name="excerpt"
          required
          minLength={10}
          maxLength={500}
          className={`${control} min-h-28 py-3`}
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Thể loại
        <select name="category" className={control}>
          {categories.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Tags
        <span className="text-muted text-xs font-normal">
          Tối đa 12 từ khóa, ngăn cách bằng dấu phẩy.
        </span>
        <input name="tags" placeholder="portrait, vietnam, studio" className={control} />
      </label>
      {error ? (
        <p className="text-danger text-sm" role="alert">
          {error}
        </p>
      ) : null}
      <div>
        <button
          disabled={pending}
          className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold disabled:opacity-50"
        >
          {pending ? "Đang tạo…" : "Tạo bản nháp"}
        </button>
      </div>
    </form>
  );
}

export function ResourceEditor({ resource }: { resource: SchemaResourceView }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setPending(true);
    setStatus(null);
    try {
      await action();
      setStatus(success);
      router.refresh();
    } catch (cause) {
      setStatus(errorMessage(cause));
    } finally {
      setPending(false);
    }
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    return run(async () => {
      unwrapApiResult(
        await getBrowserApiClient().PATCH("/admin/resources/{resourceId}", {
          params: { path: { resourceId: resource.id } },
          body: {
            title: String(form.get("title") ?? ""),
            excerpt: String(form.get("excerpt") ?? ""),
            category: String(
              form.get("category") ?? resource.category,
            ) as SchemaResourceView["category"],
            tags: String(form.get("tags") ?? "")
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          },
        }),
      );
    }, "Đã lưu nội dung.");
  };

  const upload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const file = form.get("file");
    const alt = String(form.get("alt") ?? "");
    if (!(file instanceof File) || file.size === 0) return setStatus("Chọn một tệp để tải lên.");
    return run(async () => {
      const payload = new FormData();
      payload.set("file", file);
      const response = await fetch(
        `${config.api.url}/admin/resources/${encodeURIComponent(resource.id)}/media?alt=${encodeURIComponent(alt)}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "x-csrf-token": await getCsrfToken() },
          body: payload,
        },
      );
      if (!response.ok)
        throw new Error("Tải media thất bại. Kiểm tra định dạng, dung lượng và quyền GCS.");
      formElement.reset();
    }, "Đã thêm media.");
  };

  const publish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    return run(async () => {
      unwrapApiResult(
        await getBrowserApiClient().POST("/admin/resources/{resourceId}/publish", {
          params: { path: { resourceId: resource.id } },
          body: {
            adultConsentConfirmed: form.get("confirmed") === "on",
            reason: String(form.get("reason") ?? ""),
          },
        }),
      );
    }, "Đã xuất bản tài nguyên.");
  };

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid min-w-0 gap-10">
        <form onSubmit={(event) => void save(event)} className="grid gap-5">
          <h2 className="text-lg font-semibold">Nội dung</h2>
          <label className="grid gap-1.5 text-sm font-semibold">
            Tiêu đề
            <input name="title" defaultValue={resource.title} className={control} required />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Mô tả
            <textarea
              name="excerpt"
              defaultValue={resource.excerpt}
              className={`${control} min-h-28 py-3`}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Thể loại
            <select name="category" defaultValue={resource.category} className={control}>
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Tags
            <input name="tags" defaultValue={resource.tags.join(", ")} className={control} />
          </label>
          <div>
            <button
              disabled={pending}
              className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold disabled:opacity-50"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
        <form onSubmit={(event) => void upload(event)} className="bg-subtle grid gap-5 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold">Thêm media</h2>
            <p className="text-muted mt-1 text-sm">
              JPEG, PNG, WebP tối đa 25 MB; MP4 tối đa 500 MB. Dùng tệp preview đã che danh tính và
              đã xóa metadata nhận dạng.
            </p>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold">
            Tệp
            <input
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4"
              required
              className="w-full min-w-0 bg-white p-3 text-sm"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Mô tả hình ảnh / video
            <input name="alt" required maxLength={180} className={`${control} bg-white`} />
          </label>
          <div>
            <button
              disabled={pending}
              className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold disabled:opacity-50"
            >
              Tải lên GCS
            </button>
          </div>
        </form>
        <ul className="grid gap-3" aria-label="Media hiện có">
          {resource.media.map((item) => (
            <li
              key={item.mediaId}
              className="bg-subtle flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <span className="text-sm">{item.alt}</span>
              <button
                type="button"
                disabled={pending || resource.status === "archived"}
                className="min-h-11 px-3 text-sm underline"
                onClick={() => {
                  if (!window.confirm("Gỡ media này khỏi tài nguyên và yêu cầu xóa tệp GCS?"))
                    return;
                  void run(async () => {
                    const response = await fetch(
                      `${config.api.url}/admin/resources/${encodeURIComponent(resource.id)}/media/${encodeURIComponent(item.mediaId)}`,
                      {
                        method: "DELETE",
                        credentials: "include",
                        headers: { "x-csrf-token": await getCsrfToken() },
                      },
                    );
                    if (!response.ok) throw new Error("Không thể gỡ media.");
                  }, "Đã gỡ media khỏi tài nguyên.");
                }}
              >
                Gỡ media
              </button>
            </li>
          ))}
        </ul>
      </div>
      <aside>
        <div className="bg-subtle p-5">
          <p className="text-muted text-xs">Trạng thái</p>
          <p className="mt-1 font-semibold capitalize">{resource.status}</p>
          <p className="text-muted mt-5 text-xs">Media</p>
          <p className="mt-1 font-semibold tabular-nums">{resource.media.length}</p>
        </div>
        <form onSubmit={(event) => void publish(event)} className="mt-6 grid gap-4">
          <h2 className="text-lg font-semibold">Xuất bản</h2>
          <label className="flex items-start gap-3 text-sm leading-6">
            <input type="checkbox" name="confirmed" required className="mt-1 size-4" />
            <span>
              Tôi xác nhận mọi người trong nội dung từ 18 tuổi, đã đồng thuận và Asianature có quyền
              phân phối.
            </span>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Ghi chú xác minh
            <textarea
              name="reason"
              required
              minLength={3}
              maxLength={500}
              className={`${control} min-h-24 py-3`}
            />
          </label>
          <button
            disabled={pending || resource.media.length === 0 || resource.status === "archived"}
            className="bg-ink text-canvas min-h-11 px-5 text-sm font-semibold disabled:opacity-50"
          >
            {resource.status === "published" ? "Xác minh và xuất bản lại" : "Xuất bản"}
          </button>
        </form>
        {resource.status !== "archived" ? (
          <form
            className="mt-6 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const reason = String(new FormData(event.currentTarget).get("archiveReason") ?? "");
              if (!window.confirm("Lưu trữ tài nguyên và gỡ bài khỏi bộ sưu tập?")) return;
              void run(async () => {
                unwrapApiResult(
                  await getBrowserApiClient().POST("/admin/resources/{resourceId}/archive", {
                    params: { path: { resourceId: resource.id } },
                    body: { reason },
                  }),
                );
              }, "Đã lưu trữ tài nguyên.");
            }}
          >
            <label className="grid gap-1 text-sm">
              Lý do lưu trữ
              <input
                className={control}
                required
                minLength={3}
                maxLength={500}
                name="archiveReason"
              />
            </label>
            <button className="bg-subtle min-h-11 px-4 text-sm" disabled={pending}>
              Lưu trữ và gỡ bài
            </button>
          </form>
        ) : null}
        {status ? (
          <p className="text-muted mt-5 text-sm" role="status">
            {status}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
