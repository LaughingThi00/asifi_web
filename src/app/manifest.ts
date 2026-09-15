import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: siteConfig.theme.light,
    theme_color: siteConfig.theme.light,
    orientation: "any",
    icons: [
      { src: siteConfig.branding.appIcon192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: siteConfig.branding.appIcon, sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: siteConfig.branding.maskableIcon,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
