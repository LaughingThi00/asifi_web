"use client";

import Script from "next/script";
import { RotateCcw } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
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
      "response-field": false;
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

export type TurnstileFieldHandle = {
  reset(): void;
};

type TurnstileFieldProps = {
  action: "signup" | "login" | "forgot_password" | "contact";
  onTokenChange: (token: string | null) => void;
  ref?: Ref<TurnstileFieldHandle>;
};

export function TurnstileField({ action, onTokenChange, ref }: TurnstileFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const siteKey = config.security.turnstileSiteKey;

  const reset = () => {
    onTokenChange(null);
    if (widgetIdRef.current === null) return;
    setMessage(null);
    window.turnstile?.reset(widgetIdRef.current);
  };
  useImperativeHandle(ref, () => ({ reset }));

  useEffect(() => {
    const widget = window.turnstile;
    const container = containerRef.current;
    if (!scriptReady || !siteKey || !container || !widget) return;
    const widgetId = widget.render(container, {
      sitekey: siteKey,
      action,
      theme: "auto",
      "response-field": false,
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
    widgetIdRef.current = widgetId;
    return () => {
      widget.remove(widgetId);
      widgetIdRef.current = null;
    };
  }, [action, onTokenChange, scriptReady, siteKey]);

  if (!config.security.turnstileEnabled) return null;

  return (
    <div className="grid gap-2">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => {
          onTokenChange(null);
          setMessage("Security check could not load. Check your connection and reload the page.");
        }}
      />
      <div ref={containerRef} className="min-h-[65px]" aria-label="Security check" />
      {message ? (
        <div className="flex items-center justify-between gap-3" role="alert">
          <p className="text-danger text-sm">{message}</p>
          {scriptReady ? (
            <Button type="button" size="sm" variant="secondary" onClick={reset}>
              <RotateCcw aria-hidden="true" />
              Retry
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
