const CACHE_NAME = "base-public-shell-v2";
const PUBLIC_SHELL = ["/offline", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];
const SENSITIVE_PREFIXES = [
  "/api/",
  "/admin",
  "/account",
  "/dashboard",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PUBLIC_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

function safeAppPath(value, fallback = "/account/notifications") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  try {
    const url = new URL(value, self.location.origin);
    return url.origin === self.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback;
  } catch {
    return fallback;
  }
}

function safeAssetPath(value, fallback) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : fallback;
}

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data?.json() ?? {};
  } catch {
    payload = {};
  }
  const title = typeof payload.title === "string" ? payload.title : "New notification";
  const body = typeof payload.body === "string" ? payload.body : "Open the app to view it.";
  const unreadCount = Number.isFinite(payload.unreadCount) ? Math.max(0, payload.unreadCount) : 0;
  const targetPath = safeAppPath(payload.targetPath);
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, {
        body,
        icon: safeAssetPath(payload.icon, "/icon-192.png"),
        badge: safeAssetPath(payload.badge, "/notification-icon.svg"),
        image: safeAssetPath(payload.image, undefined),
        tag:
          typeof payload.notificationId === "string"
            ? `notification-${payload.notificationId}`
            : undefined,
        data: {
          notificationId: payload.notificationId,
          targetPath,
          type: payload.type,
        },
      }),
      unreadCount > 0 && "setAppBadge" in self.registration
        ? self.registration.setAppBadge(unreadCount)
        : unreadCount === 0 && "clearAppBadge" in self.registration
          ? self.registration.clearAppBadge()
          : Promise.resolve(),
    ]),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetPath = safeAppPath(event.notification.data?.targetPath);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (clients) => {
      const appClient = clients.find(
        (client) => new URL(client.url).origin === self.location.origin,
      );
      if (appClient) {
        if ("navigate" in appClient) await appClient.navigate(targetPath);
        return appClient.focus();
      }
      return self.clients.openWindow(targetPath);
    }),
  );
});

self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      clients.forEach((client) => client.postMessage({ type: "PUSH_SUBSCRIPTION_STALE" }));
    }),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (SENSITIVE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/offline")));
    return;
  }

  const isImmutableAsset =
    url.pathname.startsWith("/_next/static/") ||
    /^\/icon-(192|512|maskable-512)\.png$/.test(url.pathname);
  if (!isImmutableAsset) return;

  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok && !response.headers.has("set-cookie")) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    }),
  );
});
