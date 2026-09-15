import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  decodeVapidPublicKey,
  subscribeToWebPush,
  supportsWebPush,
  unsubscribeFromWebPush,
} from "@/features/notifications/web-push";

vi.mock("@/lib/api/client", () => ({ getCsrfToken: vi.fn(async () => "csrf-token") }));

describe("Web Push", () => {
  const originalNotification = window.Notification;
  const originalPushManager = window.PushManager;
  const originalServiceWorker = navigator.serviceWorker;

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: originalNotification,
    });
    Object.defineProperty(window, "PushManager", {
      configurable: true,
      value: originalPushManager,
    });
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: originalServiceWorker,
    });
    vi.unstubAllGlobals();
  });

  it("detects unsupported browsers and decodes the VAPID public key", () => {
    Object.defineProperty(window, "PushManager", { configurable: true, value: undefined });
    expect(supportsWebPush()).toBe(false);
    expect([...decodeVapidPublicKey("AQID")]).toEqual([1, 2, 3]);
  });

  it("does not subscribe after permission is denied", async () => {
    const requestPermission = vi.fn(async () => "denied" as NotificationPermission);
    Object.defineProperty(window, "PushManager", { configurable: true, value: class {} });
    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: { permission: "denied", requestPermission },
    });
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: {} });

    await expect(subscribeToWebPush()).rejects.toThrow("permission was not granted");
    expect(requestPermission).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("retrieves the public key, subscribes, persists, and unsubscribes", async () => {
    const unsubscribe = vi.fn(async () => true);
    const subscription = {
      endpoint: "https://push.example/subscription",
      toJSON: () => ({
        endpoint: "https://push.example/subscription",
        keys: { auth: "a", p256dh: "b" },
      }),
      unsubscribe,
    } as unknown as PushSubscription;
    const subscribe = vi.fn(async () => subscription);
    const registration = {
      pushManager: { getSubscription: vi.fn(async () => null), subscribe },
    } as unknown as ServiceWorkerRegistration;
    Object.defineProperty(window, "PushManager", { configurable: true, value: class {} });
    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: { requestPermission: vi.fn(async () => "granted") },
    });
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: {
        getRegistration: vi.fn(async () => registration),
        ready: Promise.resolve(registration),
      },
    });
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ publicKey: "AQID" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    await expect(subscribeToWebPush()).resolves.toBe(subscription);
    expect(subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: new Uint8Array([1, 2, 3]),
    });
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      "http://127.0.0.1:4000/api/v1/notifications/push/subscriptions",
      expect.objectContaining({ method: "POST" }),
    );

    await unsubscribeFromWebPush(subscription);
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      "http://127.0.0.1:4000/api/v1/notifications/push/subscriptions",
      expect.objectContaining({ method: "DELETE" }),
    );
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
