"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";

export function ResolveMessageForm({ messageId }: { messageId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note") ?? "");
    setPending(true);
    setError(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().PATCH("/admin/messages/{messageId}/resolve", {
          params: { path: { messageId } },
          body: { note },
        }),
      );
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  };
  return (
    <form onSubmit={(event) => void submit(event)} className="mt-4 flex flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor={`note-${messageId}`}>
        Ghi chú xử lý
      </label>
      <input
        id={`note-${messageId}`}
        name="note"
        required
        minLength={3}
        maxLength={500}
        placeholder="Ghi chú xử lý"
        className="min-h-11 min-w-0 flex-1 bg-white px-3 text-sm outline-none focus-visible:ring-2"
      />
      <button
        disabled={pending}
        className="bg-ink text-canvas min-h-10 px-4 text-sm font-semibold disabled:opacity-50"
      >
        {pending ? "Đang lưu…" : "Đánh dấu đã xử lý"}
      </button>
      {error ? (
        <p className="text-danger text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
