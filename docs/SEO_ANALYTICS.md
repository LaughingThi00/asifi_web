# SEO, Analytics, and Monitoring

## Route index policy

| Route class                              | Default indexing                                  |
| ---------------------------------------- | ------------------------------------------------- |
| Landing, features, pricing, FAQ          | Index when complete and canonical                 |
| Public blog or changelog                 | Index when enabled                                |
| Terms and privacy                        | Index according to project policy                 |
| Sign in, sign up, reset, callbacks       | No index                                          |
| Account and authenticated app            | No index unless a product documents a public case |
| Admin                                    | No index                                          |
| Checkout and payment result              | No index                                          |
| Internal error, preview, and test routes | No index                                          |

Robots directives reduce discovery but do not provide access control.

## Metadata

Use the Next.js Metadata API with centralized helpers for:

- absolute canonical URLs
- title templates and concise descriptions
- Open Graph title, description, URL, image, and locale
- Twitter card metadata
- favicon and app icons
- robots directives
- alternates for enabled locale routes

Build canonicals from validated `NEXT_PUBLIC_APP_URL`, not request headers from an untrusted proxy. Exclude transient query parameters, filters, tracking parameters, and session data unless the page has an explicit canonical strategy.

Each indexable page has one descriptive `h1`, semantic landmarks, logical heading order, and meaningful link text.

## Sitemap and robots

Generate `sitemap.xml` from known public routes and server-provided public content. Do not enumerate account, admin, auth callback, checkout, or private resource URLs. Use accurate modification dates rather than the build time when the server provides them.

`robots.txt` references the canonical sitemap and disallows obvious private route families. The same routes still require real authentication and authorization.

## Structured data

Add JSON-LD only for content actually present on the page, such as Organization, WebSite, Product, FAQ, Article, BreadcrumbList, or SoftwareApplication when appropriate. Values come from trusted configuration or validated server content.

Serialize JSON-LD safely and never interpolate raw user HTML. Validate against current search-engine tools before release. Do not invent ratings, prices, availability, authors, or organization details.

## Search Console

`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` supplies the public verification token through Metadata API. Production configuration must use the verified canonical origin. Submit the generated sitemap after deployment and monitor coverage for accidental private route indexation.

## Analytics adapter

Product code calls a centralized API such as:

```ts
trackEvent("checkout_started", { provider: "paddle" });
```

The adapter selects enabled providers and becomes a no-op when analytics is disabled or consent is required but absent. Components do not import Google Analytics or another vendor directly.

Maintain a typed event catalog with stable names, allowed properties, owner, purpose, and consent category. Avoid sending an event merely because a component rendered.

## Privacy rules

Never send these values to analytics or monitoring:

- passwords, reset tokens, access tokens, refresh tokens, CSRF tokens, or cookies
- payment secrets, bank details, complete provider payloads, or private checkout URLs
- sensitive form content, private messages, or uploaded file contents
- direct private media URLs or signed query strings
- raw API headers or response bodies

Minimize user identifiers. Respect consent, regional requirements, Do Not Track decisions when adopted by the product, and deletion obligations. Cookie and privacy settings are product and jurisdiction decisions recorded in `docs/PROJECT_DECISIONS.md`.

## Google Analytics

Load Google Analytics only when `NEXT_PUBLIC_GA_ID` is valid, the feature is enabled, and consent policy permits it. Prevent duplicate page views during client navigation. Exclude development and test environments unless explicitly testing analytics.

## Sentry

Sentry is optional and configured through a central adapter. Scrub request headers, cookies, query strings, form values, breadcrumbs, and user context before transport. Use private source-map upload credentials only in CI or the deployment platform. A public DSN is not a license to collect sensitive data.

## Web Vitals

Collect Core Web Vitals when useful with sampling and route classification. Investigate by page type and device class. Do not attach full URLs when they may contain user data. Performance telemetry follows the same consent and redaction policy.

## Verification

- Inspect metadata, canonical, Open Graph, robots, and sitemap output in a production build.
- Confirm private route families are absent from the sitemap and emit noindex.
- Validate structured data against rendered content.
- Verify analytics stays silent before required consent.
- Assert the event allowlist rejects sensitive properties.
- Test client navigation for duplicate page views.
- Confirm Sentry scrubbing and private source-map handling.
