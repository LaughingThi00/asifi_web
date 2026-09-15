# Google Search Console Setup

1. Configure the production `NEXT_PUBLIC_APP_URL` with the preferred HTTPS canonical domain.
2. Add the Search Console verification value as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in the deployment secret/config system; do not hardcode it in the layout.
3. Replace starter branding and run the production-mode `yarn seo:check`.
4. Deploy and verify ownership in Google Search Console.
5. Submit `https://<canonical-domain>/sitemap.xml`.
6. Inspect representative public URLs and confirm canonical, indexability, rendered content, and social image.
7. Monitor indexing coverage and Core Web Vitals after release. Investigate unexpected private/noindex URLs rather than adding them to the sitemap.
