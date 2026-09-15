"use client";

import { FileUp, RefreshCw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { config } from "@/config/config";
import type { components } from "@/lib/api/generated/schema";
import { getCsrfToken } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { mediaContentUrl } from "@/lib/security/urls";
import { trackEvent } from "@/lib/analytics/events";

type Media = components["schemas"]["Media"];

export function MediaImage({
  mediaId,
  alt,
  className,
}: {
  mediaId: string;
  alt: string;
  className?: string;
}) {
  return (
    // Private media must reach the application endpoint with ambient cookies. The Next image proxy is bypassed deliberately.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={mediaContentUrl(mediaId)}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}

export function MediaVideo({ mediaId, className }: { mediaId: string; className?: string }) {
  return (
    <video src={mediaContentUrl(mediaId)} className={className} controls preload="metadata">
      Your browser cannot play this video.
    </video>
  );
}

export function MediaUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [media, setMedia] = useState<Media | null>(null);
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<"idle" | "uploading" | "failed">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    if (!file) return;
    setState("uploading");
    setMessage(null);
    setProgress(0);
    try {
      const nextMedia = await uploadWithProgress(file, media?.mediaId, setProgress);
      setMedia(nextMedia);
      setFile(null);
      setState("idle");
      setMessage(media ? "Media replaced." : "Media uploaded.");
      if (inputRef.current) inputRef.current.value = "";
      trackEvent("media_upload_completed", { kind: nextMedia.kind });
    } catch (error) {
      setState("failed");
      setMessage(errorMessage(error));
    }
  }

  async function remove() {
    if (!media) return;
    setMessage(null);
    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch(`${config.api.url}/media/${encodeURIComponent(media.mediaId)}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "x-csrf-token": csrfToken },
      });
      if (!response.ok) throw new Error("Media could not be deleted. Try again.");
      setMedia(null);
      setMessage("Media deleted.");
    } catch (error) {
      setMessage(errorMessage(error));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(18rem,0.75fr)_minmax(0,1.25fr)]">
      <section className="grid content-start gap-4">
        <label htmlFor="media-file" className="text-sm font-semibold">
          Image or video
        </label>
        <input
          ref={inputRef}
          id="media-file"
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="border-line-strong bg-surface file:border-line file:bg-subtle block min-h-11 w-full rounded-md border file:me-3 file:min-h-11 file:border-0 file:border-e file:px-3 file:text-sm file:font-semibold"
        />
        <p className="text-muted text-sm">
          The server validates type, size, ownership, and content. The browser receives only a media
          ID.
        </p>
        {file ? (
          <p className="truncate text-sm">
            <span className="text-muted">Selected:</span> {file.name}
          </p>
        ) : null}
        {state === "uploading" ? (
          <div>
            <div
              className="rounded-pill bg-subtle h-2 overflow-hidden"
              role="progressbar"
              aria-label="Upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="bg-accent h-full transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-muted mt-2 text-sm tabular-nums">Uploading {progress}%</p>
          </div>
        ) : null}
        {message ? (
          <p
            className={state === "failed" ? "text-danger text-sm" : "text-muted text-sm"}
            role="status"
          >
            {message}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => void submit()}
            disabled={!file || state === "uploading"}
          >
            {state === "failed" ? <RefreshCw aria-hidden="true" /> : <FileUp aria-hidden="true" />}
            {state === "uploading"
              ? "Uploading…"
              : state === "failed"
                ? "Retry upload"
                : media
                  ? "Replace media"
                  : "Upload media"}
          </Button>
          {media ? <DeleteMediaDialog onConfirm={remove} /> : null}
        </div>
      </section>
      <section
        className="border-line-strong bg-surface grid min-h-72 place-items-center overflow-hidden rounded-lg border border-dashed p-4"
        aria-label="Media preview"
      >
        {media?.kind === "image" ? (
          <MediaImage
            mediaId={media.mediaId}
            alt="Uploaded media preview"
            className="max-h-[28rem] w-full rounded-md object-contain outline outline-1 outline-black/10 dark:outline-white/10"
          />
        ) : media?.kind === "video" ? (
          <MediaVideo mediaId={media.mediaId} className="max-h-[28rem] w-full rounded-md" />
        ) : (
          <p className="text-muted max-w-sm text-center text-sm">
            Uploaded media will appear here through the server content endpoint.
          </p>
        )}
      </section>
    </div>
  );
}

function DeleteMediaDialog({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  async function confirm() {
    setPending(true);
    await onConfirm();
    setPending(false);
    setOpen(false);
  }
  return (
    <>
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this media?"
        description="The server will delete this asset for the current product. Links that use its media ID will stop working."
        confirmLabel="Delete media"
        destructive
        pending={pending}
        onConfirm={() => void confirm()}
      />
    </>
  );
}

async function uploadWithProgress(
  file: File,
  mediaId: string | undefined,
  onProgress: (value: number) => void,
): Promise<Media> {
  const csrfToken = await getCsrfToken();
  const form = new FormData();
  form.append("file", file);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const suffix = mediaId ? `/${encodeURIComponent(mediaId)}` : "";
    xhr.open(mediaId ? "PUT" : "POST", `${config.api.url}/media${suffix}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("x-csrf-token", csrfToken);
    xhr.setRequestHeader("accept", "application/json");
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error("Upload failed. Check the file and try again."));
        return;
      }
      try {
        const value: unknown = JSON.parse(xhr.responseText);
        if (!isMedia(value)) throw new Error("The server returned an invalid media response.");
        resolve(value);
      } catch (error) {
        reject(error);
      }
    });
    xhr.addEventListener("error", () =>
      reject(new Error("Upload lost its connection. Try again.")),
    );
    xhr.addEventListener("abort", () => reject(new Error("Upload was canceled.")));
    xhr.send(form);
  });
}

function isMedia(value: unknown): value is Media {
  return (
    typeof value === "object" &&
    value !== null &&
    "mediaId" in value &&
    typeof value.mediaId === "string" &&
    "kind" in value &&
    (value.kind === "image" || value.kind === "video") &&
    "status" in value
  );
}
