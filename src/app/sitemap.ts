import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/seo/metadata";

export const publicRoutes = [
  "/",
  "/features",
  "/pricing",
  "/faq",
  "/contact",
  "/terms",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((path) => ({
    url: canonicalUrl(path),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
}
