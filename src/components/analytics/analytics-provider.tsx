"use client";

import Script from "next/script";
import { useReportWebVitals } from "next/web-vitals";
import { useSyncExternalStore } from "react";
import { config } from "@/config/config";
import { Button } from "@/components/ui/button";

const consentKey = "base.analytics-consent.v1";
type Consent = "accepted" | "declined" | null;

function readConsent(): Consent {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem(consentKey);
  return saved === "accepted" || saved === "declined" ? saved : null;
}

function subscribeToConsent(onStoreChange: () => void): () => void {
  const handleChange = () => onStoreChange();
  window.addEventListener("storage", handleChange);
  window.addEventListener("base:analytics-consent", handleChange);
  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener("base:analytics-consent", handleChange);
  };
}

export function AnalyticsProvider() {
  const consent = useSyncExternalStore(subscribeToConsent, readConsent, () => null);

  useReportWebVitals((metric) => {
    if (consent !== "accepted") return;
    window.gtag?.("event", metric.name, {
      value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
      event_category: "Web Vitals",
      event_label: metric.id,
      non_interaction: true,
    });
  });

  function choose(nextConsent: Exclude<Consent, null>) {
    window.localStorage.setItem(consentKey, nextConsent);
    window.dispatchEvent(new Event("base:analytics-consent"));
  }

  const analyticsId = config.analytics.googleAnalyticsId;

  return (
    <>
      {consent === "accepted" && analyticsId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${analyticsId}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}

      {analyticsId && consent === null ? (
        <section
          aria-label="Analytics preference"
          className="safe-bottom border-line bg-raised fixed inset-x-3 bottom-3 z-70 mx-auto max-w-xl rounded-lg border p-4 shadow-[var(--shadow-high)]"
        >
          <p className="text-ink text-sm">
            Allow anonymous usage analytics? We do not send form contents or credentials.
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={() => choose("accepted")}>
              Allow
            </Button>
            <Button size="sm" variant="secondary" onClick={() => choose("declined")}>
              Decline
            </Button>
          </div>
        </section>
      ) : null}
    </>
  );
}
