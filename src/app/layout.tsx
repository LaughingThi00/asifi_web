import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import { AppProviders } from "@/components/providers/app-providers";
import { ThemeScript } from "@/components/theme/theme-script";
import { config } from "@/config/config";
import { siteConfig } from "@/config/site";
import { PwaController } from "@/features/pwa/pwa-controller";
import { createPageMetadata } from "@/lib/seo/metadata";
import "./globals.css";

export const metadata: Metadata = {
  ...createPageMetadata(),
  title: siteConfig.title,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: siteConfig.branding.favicon, type: "image/png" },
      { url: siteConfig.branding.logoMark, type: "image/svg+xml" },
    ],
    apple: siteConfig.branding.appleTouchIcon,
  },
  verification: config.seo.googleSiteVerification
    ? { google: config.seo.googleSiteVerification }
    : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: siteConfig.theme.light },
    { media: "(prefers-color-scheme: dark)", color: siteConfig.theme.dark },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const messages = await getMessages();
  return (
    <html lang={siteConfig.locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <NextIntlClientProvider messages={messages}>
          <AppProviders>{children}</AppProviders>
          <PwaController />
          <AnalyticsProvider />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
