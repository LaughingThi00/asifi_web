import { config } from "@/config/config";

const canonicalUrl = config.app.url;

export const siteConfig = Object.freeze({
  name: "Web Base",
  shortName: "Base",
  description: "A frontend foundation with clear server boundaries.",
  domain: new URL(canonicalUrl).hostname,
  canonicalUrl,
  locale: "en",
  supportedLocales: ["en"] as const,
  title: Object.freeze({
    default: "Web Base — Frontend foundation",
    template: "%s | Web Base",
  }),
  branding: Object.freeze({
    placeholder: true,
    logo: "/icon.svg",
    logoDark: "/icon.svg",
    logoMark: "/icon.svg",
    favicon: "/favicon.png",
    appleTouchIcon: "/apple-touch-icon.png",
    appIcon192: "/icon-192.png",
    appIcon: "/icon-512.png",
    maskableIcon: "/icon-maskable-512.png",
    notificationIcon: "/notification-icon.svg",
    defaultOgImage: "/social/default-og.svg",
  }),
  theme: Object.freeze({
    light: "#f5f0e7",
    dark: "#25221e",
  }),
  social: Object.freeze({
    facebook: undefined,
    twitter: undefined,
    linkedin: undefined,
    github: undefined,
  }),
  contact: Object.freeze({
    supportEmail: "support@example.com",
  }),
  navigation: Object.freeze({
    marketing: [
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
    account: [
      { href: "/dashboard", label: "Overview" },
      { href: "/account/profile", label: "Profile" },
      { href: "/account/security", label: "Security" },
      { href: "/account/billing", label: "Billing" },
      { href: "/account/media", label: "Media" },
      { href: "/account/notifications", label: "Notifications" },
    ],
  }),
});
