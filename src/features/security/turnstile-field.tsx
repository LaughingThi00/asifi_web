"use client";

import Script from "next/script";
import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { config } from "@/config/config";

type TurnstileWidget = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      "timeout-callback": () => void;
      theme: "auto";
    },
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileWidget;
  }
}

type TurnstileFieldProps = {
  action: "signup" | "login" | "forgot_password" | "contact" | "anonymous_sensitive";
  onTokenChange: (token: string | null) => void;
};

export function TurnstileField({ action, onTokenChange }: TurnstileFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(
    () => typeof window !== "undefined" && Boolean(window.turnstile),
  );
  const [message, setMessage] = useState<string | null>(null);
  const siteKey = config.security.turnstileSiteKey;

  const mountWidget = useCallback(() => {
    if (!config.security.turnstileEnabled || !siteKey || !containerRef.current || !window.turnstile)
      return;
    if (widgetIdRef.current) window.turnstile.remove(widgetIdRef.current);
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      action,
      theme: "auto",
      callback(token) {
        setMessage(null);
        onTokenChange(token);
      },
      "expired-callback"() {
        onTokenChange(null);
        setMessage("Security check expired. Run it again.");
      },
      "error-callback"() {
        onTokenChange(null);
        setMessage("Security check failed to load. Check your connection and retry.");
      },
      "timeout-callback"() {
        onTokenChange(null);
        setMessage("Security check timed out. Run it again.");
      },
    });
  }, [action, onTokenChange, siteKey]);

  useEffect(() => {
    if (scriptReady) mountWidget();
    return () => {
      if (widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    };
  }, [mountWidget, scriptReady]);

  if (!config.security.turnstileEnabled) return null;

  return (
    <div className="grid gap-2">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() =>
          setMessage("Security check could not load. Check your connection and retry.")
        }
      />
      <div ref={containerRef} className="min-h-[65px]" aria-label="Security check" />
      {message ? (
        <div className="flex items-center justify-between gap-3" role="alert">
          <p className="text-danger text-sm">{message}</p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              setMessage(null);
              onTokenChange(null);
              if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
              else mountWidget();
            }}
          >
            <RotateCcw aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : null}
    </div>
  );
}
