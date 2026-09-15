"use client";

import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { toast } from "@/components/ui/toast";
import { config } from "@/config/config";
import type { components } from "@/lib/api/generated/schema";
import { replaceDocument } from "@/lib/navigation/document-navigation";
import { safeInternalPath } from "@/lib/security/urls";

export type Notification = components["schemas"]["Notification"];
export type NotificationPage = components["schemas"]["NotificationPage"];
export const notificationListKey = ["notifications", "list"] as const;

export function addNotificationToCache(
  current: InfiniteData<NotificationPage, number> | undefined,
  notification: Notification,
): InfiniteData<NotificationPage, number> {
  if (!current) {
    return { pages: [{ items: [notification], page: 1, total: 1 }], pageParams: [1] };
  }
  if (current.pages.some((page) => page.items.some((item) => item.id === notification.id))) {
    return current;
  }
  const [first, ...rest] = current.pages;
  if (!first) return current;
  return {
    ...current,
    pages: [{ ...first, items: [notification, ...first.items], total: first.total + 1 }, ...rest],
  };
}

function parseNotification(value: string): Notification | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("id" in parsed) ||
      !("title" in parsed) ||
      !("body" in parsed) ||
      !("createdAt" in parsed) ||
      typeof parsed.id !== "string" ||
      typeof parsed.title !== "string" ||
      typeof parsed.body !== "string" ||
      typeof parsed.createdAt !== "string"
    ) {
      return null;
    }
    return {
      id: parsed.id,
      title: parsed.title,
      body: parsed.body,
      createdAt: parsed.createdAt,
      read: "read" in parsed && parsed.read === true,
      ...("href" in parsed && typeof parsed.href === "string" ? { href: parsed.href } : {}),
    };
  } catch {
    return null;
  }
}

export function useNotificationRealtime(enabled = true): void {
  const queryClient = useQueryClient();
  const seenIds = useRef(new Set<string>());

  useEffect(() => {
    if (!enabled || typeof EventSource === "undefined") return;
    let source: EventSource | undefined;
    let reconnectTimer: number | undefined;
    let attempt = 0;
    let stopped = false;

    const recover = () => queryClient.invalidateQueries({ queryKey: notificationListKey });
    const connect = () => {
      if (stopped) return;
      source = new EventSource(`${config.api.url}/notifications/events`, {
        withCredentials: true,
      });
      source.onopen = () => {
        attempt = 0;
      };
      const onNotification = (event: MessageEvent<string>) => {
        const notification = parseNotification(event.data);
        const eventId = event.lastEventId || notification?.id;
        if (!notification || (eventId && seenIds.current.has(eventId))) return;
        if (eventId) {
          seenIds.current.add(eventId);
          if (seenIds.current.size > 200)
            seenIds.current.delete(seenIds.current.values().next().value!);
        }
        queryClient.setQueryData<InfiniteData<NotificationPage, number>>(
          notificationListKey,
          (current) => addNotificationToCache(current, notification),
        );
        if (window.location.pathname !== "/account/notifications") {
          const target = safeInternalPath(notification.href, "/account/notifications");
          toast.info({
            id: `notification-${notification.id}`,
            title: notification.title,
            description: notification.body,
            action: { label: "Open", onClick: () => replaceDocument(target) },
          });
        }
      };
      source.onmessage = onNotification;
      source.addEventListener("notification", onNotification as EventListener);
      source.onerror = () => {
        source?.close();
        void recover();
        const delay = Math.min(30_000, 1_000 * 2 ** attempt++);
        reconnectTimer = window.setTimeout(connect, delay);
      };
    };

    connect();
    return () => {
      stopped = true;
      source?.close();
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
    };
  }, [enabled, queryClient]);
}

export function useNotificationBadge(unreadCount: number): void {
  useEffect(() => {
    const badgeNavigator = navigator as Navigator & {
      setAppBadge?: (count?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    const update =
      unreadCount > 0
        ? badgeNavigator.setAppBadge?.(unreadCount)
        : badgeNavigator.clearAppBadge?.();
    void update?.catch(() => undefined);
  }, [unreadCount]);
}
