"use client";

import { useNotificationRealtime } from "@/features/notifications/notification-realtime";

export function NotificationRealtimeBridge() {
  useNotificationRealtime();
  return null;
}
