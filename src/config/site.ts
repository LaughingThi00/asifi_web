import { config } from "@/config/config";

const canonicalUrl = config.app.url;

export const siteConfig = Object.freeze({
  name: "Asianature",
  shortName: "Asianature",
  description: "Bộ sưu tập hình ảnh và video preview của người mẫu châu Á trưởng thành.",
  domain: new URL(canonicalUrl).hostname,
  canonicalUrl,
  locale: "vi",
  supportedLocales: ["vi"] as const,
  title: Object.freeze({
    default: "Asianature — Bộ sưu tập người mẫu châu Á",
    template: "%s | Asianature",
  }),
  branding: Object.freeze({
    placeholder: false,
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
    light: "#ffffff",
    dark: "#ffffff",
  }),
  social: Object.freeze({
    facebook: undefined,
    twitter: undefined,
    linkedin: undefined,
    github: undefined,
  }),
  contact: Object.freeze({
    supportEmail: config.contact.supportEmail,
    directUrl: config.contact.adminContactUrl,
  }),
  navigation: Object.freeze({
    marketing: [
      { href: "/", label: "Bộ sưu tập" },
      { href: "/safety", label: "An toàn" },
      { href: "/contact", label: "Liên hệ" },
    ],
    account: [] as readonly { href: string; label: string }[],
  }),
});
