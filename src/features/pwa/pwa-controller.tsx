"use client";

import { Download, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics/events";
import { Button } from "@/components/ui/button";
import { config } from "@/config/config";
import {
  isBeforeInstallPromptEvent,
  isIos,
  isStandalone,
  type BeforeInstallPromptEvent,
} from "@/features/pwa/pwa-utils";

function subscribeToDisplayMode(onStoreChange: () => void): () => void {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

export function PwaController() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [installedByEvent, setInstalledByEvent] = useState(false);
  const installed =
    useSyncExternalStore(subscribeToDisplayMode, isStandalone, () => false) || installedByEvent;

  useEffect(() => {
    if (config.app.environment === "test" || !("serviceWorker" in navigator)) return;

    let refreshing = false;
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    const register = async () => {
      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      if (registration.waiting) setWaitingWorker(registration.waiting);
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            setWaitingWorker(worker);
          }
        });
      });
    };
    void register().catch(() => undefined);

    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      if (!isBeforeInstallPromptEvent(event)) return;
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => {
      setInstalledByEvent(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (installPrompt) {
      trackEvent("pwa_install_opened", { platform: "native" });
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      trackEvent("pwa_install_result", { outcome: choice.outcome });
      setInstallPrompt(null);
      return;
    }
    if (isIos()) {
      trackEvent("pwa_install_opened", { platform: "ios" });
      setShowIosHelp(true);
      return;
    }
    trackEvent("pwa_install_opened", { platform: "manual" });
    setShowIosHelp(true);
  }, [installPrompt]);

  if (installed && !waitingWorker) return null;

  return (
    <div className="fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {waitingWorker ? (
        <div className="border-line bg-raised flex items-center gap-3 rounded-md border p-3 shadow-[var(--shadow-high)]">
          <p className="text-sm">An update is ready.</p>
          <Button size="sm" onClick={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}>
            <RefreshCw aria-hidden="true" />
            Update
          </Button>
        </div>
      ) : null}
      {!installed ? (
        <>
          {showIosHelp ? (
            <div
              className="border-line bg-raised max-w-xs rounded-md border p-3 text-sm shadow-[var(--shadow-high)]"
              role="status"
            >
              {isIos()
                ? "In Safari, tap Share, then Add to Home Screen."
                : "Use your browser's Install app menu."}
            </div>
          ) : null}
          <Button size="sm" variant="secondary" onClick={() => void install()}>
            <Download aria-hidden="true" />
            Install app
          </Button>
        </>
      ) : null}
    </div>
  );
}
