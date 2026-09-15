"use client";

import { useEffect } from "react";
import { config } from "@/config/config";
import { clearCsrfToken, getCsrfToken } from "@/lib/api/client";

const REFRESH_INTERVAL_MS = 10 * 60 * 1_000;

async function refreshSession(): Promise<void> {
  const execute = async () => {
    const response = await fetch(`${config.api.url}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "x-csrf-token": await getCsrfToken(),
      },
      body: "{}",
      cache: "no-store",
    });
    if (!response.ok) clearCsrfToken();
  };

  const lockManager = navigator.locks;
  if (lockManager) {
    await lockManager.request("base-session-refresh", { ifAvailable: true }, async (lock) => {
      if (lock) await execute();
    });
    return;
  }
  await execute();
}

/** Keeps the short-lived access cookie fresh without exposing either token to JavaScript. */
export function SessionRefreshBridge() {
  useEffect(() => {
    let lastRefresh = Date.now();
    const refresh = () => {
      lastRefresh = Date.now();
      void refreshSession();
    };
    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS);
    const onVisibility = () => {
      if (!document.hidden && Date.now() - lastRefresh >= REFRESH_INTERVAL_MS) refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  return null;
}
