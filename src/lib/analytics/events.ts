export type AnalyticsEventMap = {
  pwa_install_opened: { platform: "native" | "ios" | "manual" };
  pwa_install_result: { outcome: "accepted" | "dismissed" };
  auth_form_submitted: { flow: "login" | "signup" | "forgot_password" | "reset_password" };
  checkout_started: { provider: "paddle" | "pay2s"; planId: string };
  payment_confirmed: {
    provider: "paddle" | "pay2s";
    confirmation: "realtime" | "polling" | "server";
  };
  media_upload_completed: { kind: "image" | "video" };
};

export type AnalyticsEventName = keyof AnalyticsEventMap;

declare global {
  interface Window {
    gtag?: (
      command: "event",
      name: string,
      properties?: Record<string, string | number | boolean>,
    ) => void;
  }
}

export function trackEvent<Name extends AnalyticsEventName>(
  name: Name,
  properties: AnalyticsEventMap[Name],
): void {
  if (typeof window === "undefined") return;
  const safeProperties = sanitizeProperties(properties);
  window.gtag?.("event", name, safeProperties);
  window.dispatchEvent(
    new CustomEvent("base:analytics", { detail: { name, properties: safeProperties } }),
  );
}

function sanitizeProperties(value: object): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  for (const [key, item] of Object.entries(value)) {
    if (/password|token|secret|email|message|card/i.test(key)) continue;
    if (["string", "number", "boolean"].includes(typeof item)) {
      result[key] = item as string | number | boolean;
    }
  }
  return result;
}
