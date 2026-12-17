import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isDevelopment = process.env.NODE_ENV === "development";
const appEnvironment = process.env.NEXT_PUBLIC_APP_ENV ?? "local";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://127.0.0.1:3000";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api/v1";

function originOf(value) {
  try {
    return new URL(value).origin;
  } catch {
    return "'self'";
  }
}

const apiOrigin = originOf(apiUrl);
const turnstileOrigins =
  process.env.NEXT_PUBLIC_TURNSTILE_ENABLED === "true" ? " https://challenges.cloudflare.com" : "";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}${turnstileOrigins} https://cdn.paddle.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  `connect-src 'self' ${apiOrigin}${turnstileOrigins} https://*.sentry.io https://www.google-analytics.com`,
  `img-src 'self' data: blob: ${apiOrigin} https://*.paddle.com`,
  "font-src 'self' data:",
  "media-src 'self' blob: " + apiOrigin,
  `frame-src https://*.paddle.com${turnstileOrigins}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(appEnvironment === "production" ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

if (appEnvironment === "production" && appUrl.startsWith("https://")) {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=31536000",
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  output: "standalone",
  async redirects() {
    return [
      ...["/signup", "/features", "/pricing", "/faq", "/dashboard", "/account/:path*"].map(
        (source) => ({ source, destination: "/", permanent: false }),
      ),
    ];
  },
  ...(isDevelopment ? { allowedDevOrigins: ["127.0.0.1", "localhost"] } : {}),
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      ...["/reset-password", "/verify-email"].map((source) => ({
        source,
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      })),
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'; connect-src 'self'",
          },
        ],
      },
      {
        source: "/offline",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
