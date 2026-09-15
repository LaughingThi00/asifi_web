"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { isIos, isStandalone } from "@/features/pwa/pwa-utils";
import {
  getPushSubscription,
  subscribeToWebPush,
  supportsWebPush,
  unsubscribeFromWebPush,
} from "@/features/notifications/web-push";

type PushState = "checking" | "unsupported" | "denied" | "disabled" | "enabled";

export function WebPushControl() {
  const [state, setState] = useState<PushState>("checking");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function checkState() {
      if (!supportsWebPush()) {
        if (active) setState("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (active) setState("denied");
        return;
      }
      const current = await getPushSubscription();
      if (!active) return;
      setSubscription(current);
      setState(current ? "enabled" : "disabled");
    }
    void checkState();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const handleMessage = (event: MessageEvent<unknown>) => {
      if (
        typeof event.data !== "object" ||
        event.data === null ||
        !("type" in event.data) ||
        event.data.type !== "PUSH_SUBSCRIPTION_STALE"
      ) {
        return;
      }
      setSubscription(null);
      setState("disabled");
      toast.info({
        id: "push-subscription-stale",
        title: "Push needs to be enabled again",
        description: "This browser replaced its notification subscription.",
      });
    };
    navigator.serviceWorker.addEventListener("message", handleMessage);
    return () => navigator.serviceWorker.removeEventListener("message", handleMessage);
  }, []);

  async function enable() {
    if (isIos() && !isStandalone()) {
      setError("Install this app first, then enable notifications from the installed app.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const current = await subscribeToWebPush();
      setSubscription(current);
      setState("enabled");
      toast.success({ id: "push-status", title: "Push notifications enabled" });
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Push notifications could not be enabled.";
      setError(message);
      if (Notification.permission === "denied") setState("denied");
      toast.error({ id: "push-status", title: "Push setup failed", description: message });
    } finally {
      setPending(false);
    }
  }

  async function disable() {
    if (!subscription) return;
    setPending(true);
    setError(null);
    try {
      await unsubscribeFromWebPush(subscription);
      setSubscription(null);
      setState("disabled");
      toast.success({ id: "push-status", title: "Push notifications disabled" });
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Push notifications could not be disabled.";
      setError(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="border-line border-y py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Web Push</p>
          <p className="text-muted mt-1 text-sm">
            {state === "unsupported"
              ? "This browser does not support Web Push."
              : state === "denied"
                ? "Notifications are blocked in this browser's site settings."
                : state === "enabled"
                  ? "This device can receive server-delivered notifications."
                  : "Enable notifications for this device when you are ready."}
          </p>
        </div>
        {state !== "checking" && state !== "unsupported" && state !== "denied" ? (
          <Button
            type="button"
            variant="secondary"
            pending={pending}
            pendingLabel={state === "enabled" ? "Disabling…" : "Enabling…"}
            onClick={() => void (state === "enabled" ? disable() : enable())}
          >
            {state === "enabled" ? "Disable push" : "Enable push"}
          </Button>
        ) : null}
      </div>
      {error ? (
        <p className="text-danger mt-3 text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
