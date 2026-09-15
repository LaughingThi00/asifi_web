import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

type PageMetadata = {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
  image?: string;
};

const privatePrefixes = [
  "/account",
  "/admin",
  "/dashboard",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/oauth",
  "/payments/callback",
];

export function isNoIndexPath(path: string): boolean {
  const pathname = new URL(path, siteConfig.canonicalUrl).pathname;
  return privatePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function canonicalUrl(path = "/"): string {
  const url = new URL(
    path.startsWith("/") && !path.startsWith("//") ? path : "/",
    siteConfig.canonicalUrl,
  );
  url.search = "";
  url.hash = "";
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString();
}

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  noIndex = isNoIndexPath(path),
  image = siteConfig.branding.defaultOgImage,
}: PageMetadata = {}): Metadata {
  const canonical = canonicalUrl(path);
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.title.default;
  const imageUrl = new URL(image, siteConfig.canonicalUrl).toString();

  return {
    metadataBase: new URL(siteConfig.canonicalUrl),
    title: title ?? { absolute: siteConfig.title.default },
    description,
    alternates: { canonical },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: "website",
      url: canonical,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      images: [{ url: imageUrl, alt: `${siteConfig.name} social preview` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}
