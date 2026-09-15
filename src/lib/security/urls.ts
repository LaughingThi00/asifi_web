import { config } from "@/config/config";

export function safeInternalPath(
  value: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!value) return fallback;
  const normalized = value.trim();
  if (
    !normalized.startsWith("/") ||
    normalized.startsWith("//") ||
    normalized.includes("\\") ||
    /[\u0000-\u001f]/.test(normalized)
  ) {
    return fallback;
  }
  return normalized;
}

export function isTrustedBillingUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    return url.hostname === "paddle.com" || url.hostname.endsWith(".paddle.com");
  } catch {
    return false;
  }
}

export function mediaContentUrl(mediaId: string): string {
  const encodedId = encodeURIComponent(mediaId);
  return `${config.api.url}/media/${encodedId}/content`;
}

export function isTrustedApiAssetUrl(value: string): boolean {
  try {
    const asset = new URL(value, config.api.url);
    return asset.protocol === "https:" || asset.origin === new URL(config.api.url).origin;
  } catch {
    return false;
  }
}
