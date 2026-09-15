import { config } from "@/config/config";
import { getCsrfToken } from "@/lib/api/client";

type PushPublicKeyResponse = { publicKey: string };

export function supportsWebPush(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function decodeVapidPublicKey(value: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const bytes = window.atob(base64);
  return Uint8Array.from(bytes, (character) => character.charCodeAt(0));
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${config.api.url}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
  });
  if (!response.ok) throw new Error("Push notification settings could not be updated.");
  return (await response.json()) as T;
}

async function mutationHeaders(): Promise<HeadersInit> {
  return { "content-type": "application/json", "x-csrf-token": await getCsrfToken() };
}

export async function getPushSubscription(): Promise<PushSubscription | null> {
  if (!supportsWebPush()) return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

export async function subscribeToWebPush(): Promise<PushSubscription> {
  if (!supportsWebPush()) throw new Error("Web Push is not supported by this browser.");
  if (Notification.permission === "denied") {
    throw new Error("Notification permission was not granted.");
  }
  const permission =
    Notification.permission === "granted"
      ? Notification.permission
      : await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Notification permission was not granted.");
  const registration =
    (await navigator.serviceWorker.getRegistration("/")) ??
    (await navigator.serviceWorker.register("/sw.js", { scope: "/" }));
  await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeVapidPublicKey(
        (await fetchJson<PushPublicKeyResponse>("/notifications/push/public-key")).publicKey,
      ),
    }));
  await fetchJson("/notifications/push/subscriptions", {
    method: "POST",
    headers: await mutationHeaders(),
    body: JSON.stringify(subscription.toJSON()),
  });
  return subscription;
}

export async function unsubscribeFromWebPush(subscription: PushSubscription): Promise<void> {
  await fetchJson("/notifications/push/subscriptions", {
    method: "DELETE",
    headers: await mutationHeaders(),
    body: JSON.stringify({ endpoint: subscription.endpoint }),
  });
  await subscription.unsubscribe();
}
