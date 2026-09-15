# SEO

## Metadata and canonical URLs

Use native Next.js Metadata APIs. `createPageMetadata` supplies human-readable titles, descriptions, deterministic canonical URLs, robots directives, Open Graph, and Twitter cards from `siteConfig`. It removes query/hash/trailing-slash duplicates. Public dynamic pages should use `generateMetadata` with authorized public server data and must not expose drafts/private records.

Do not manually append the product name to a title; the root title template handles page titles. Homepage uses the default absolute title. Descriptions summarize actual content and avoid keyword stuffing.

## Indexing boundaries

`isNoIndexPath` centralizes known private/auth families. Private layouts also set `noIndex`; authorization remains mandatory because robots directives provide no security. `robots.ts` discourages crawling private families. `sitemap.ts` includes only known public routes and never fabricates `lastModified`. Add public dynamic URLs only from authoritative published data.

## Structured data and images

`JsonLd` safely escapes serialized data and exports lightweight WebSite, Organization, and SoftwareApplication shapes. Inject only schemas supported by visible page content. Never invent ratings, authors, prices, or reviews.

Use meaningful alt text and dimensions for content images. Decorative images use empty alt text. The static default OG image is enough until a product genuinely needs dynamic image generation.

## Validation

`yarn seo:check` catches missing infrastructure/assets, duplicate toast or selection packages, invalid production canonical URLs, and starter placeholders. It complements—not replaces—Search Console, Lighthouse, a crawler, and production inspection.
