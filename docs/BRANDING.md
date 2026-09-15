# Branding

Public identity is centralized in `src/config/site.ts`. Components, metadata, manifest, canonical URLs, social previews, theme colors, support contact, and icon paths should read `siteConfig`; do not scatter product names or logo paths.

## Replace the starter brand

1. Set product `name`, `shortName`, description, title default/template, production URL, support email, and social URLs.
2. Replace the visible logo/mark and review dark-mode contrast.
3. Replace favicon, Apple touch icon, 192/512 PWA icons, maskable icon, notification icon, and default 1200×630 social image.
4. Set `branding.placeholder` to `false` only after every asset is reviewed.
5. Run `NEXT_PUBLIC_APP_ENV=production NEXT_PUBLIC_APP_URL=https://your-domain.example yarn seo:check`.

Metadata/PWA assets stay at stable public paths because browsers and installed apps cache them aggressively. The default OG and notification SVGs explicitly identify themselves as placeholders. A notification icon should be a simple monochrome silhouette; do not blindly shrink a detailed logo. A maskable icon needs safe padding around its essential mark.
