import Image from "next/image";
import Link from "next/link";
import type { SchemaResourceView } from "@/lib/api/generated/schema";
import { config } from "@/config/config";

export const categoryLabels: Record<SchemaResourceView["category"], string> = {
  portrait: "Chân dung",
  editorial: "Editorial",
  lifestyle: "Đời thường",
  video: "Video",
};

export function resourceMediaUrl(code: string, mediaId: string) {
  return `${config.api.url}/resources/${encodeURIComponent(code)}/media/${encodeURIComponent(mediaId)}`;
}

export function ResourcePreview({
  resource,
  priority = false,
}: {
  resource: SchemaResourceView;
  priority?: boolean;
}) {
  const cover = resource.media[0];
  return (
    <Link href={`/resources/${encodeURIComponent(resource.code)}`} className="group block">
      <div className="bg-subtle relative aspect-[4/5] overflow-hidden">
        {cover?.kind === "image" ? (
          <Image
            src={resourceMediaUrl(resource.code, cover.mediaId)}
            alt={cover.alt}
            fill
            unoptimized
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : cover?.kind === "video" ? (
          <video
            src={resourceMediaUrl(resource.code, cover.mediaId)}
            aria-label={cover.alt}
            preload="metadata"
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="text-faint grid h-full place-items-center text-sm">Chưa có preview</div>
        )}
        {cover?.kind === "video" ? (
          <span className="absolute end-3 top-3 bg-white px-2 py-1 text-[11px] font-semibold">
            VIDEO
          </span>
        ) : null}
      </div>
      <div className="pt-3">
        <div className="text-muted flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span>{categoryLabels[resource.category]}</span>
          <span className="font-mono">{resource.code}</span>
        </div>
        <h2 className="mt-1 text-base font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">{resource.title}</h2>
      </div>
    </Link>
  );
}

export function ResourceMediaItem({
  resource,
  index,
}: {
  resource: SchemaResourceView;
  index: number;
}) {
  const item = resource.media[index];
  if (!item) return null;
  const src = resourceMediaUrl(resource.code, item.mediaId);
  return (
    <figure>
      <div className="bg-subtle relative aspect-[4/5] overflow-hidden">
        {item.kind === "image" ? (
          <Image
            src={src}
            alt={item.alt}
            fill
            unoptimized
            priority={index === 0}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <video
            src={src}
            aria-label={item.alt}
            controls
            preload="metadata"
            playsInline
            className="h-full w-full object-contain"
          />
        )}
      </div>
      <figcaption className="text-muted mt-2 text-xs">{item.alt}</figcaption>
    </figure>
  );
}
