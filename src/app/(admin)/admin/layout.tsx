import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/layout/admin-shell";
import { requireAdmin } from "@/features/auth/server/session";
import { SessionRefreshBridge } from "@/features/auth/components/session-refresh-bridge";
import { NotificationRealtimeBridge } from "@/features/notifications/notification-realtime-bridge";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Admin", noIndex: true });

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();
  return (
    <>
      <SessionRefreshBridge />
      <NotificationRealtimeBridge />
      <AdminShell session={session}>{children}</AdminShell>
    </>
  );
}
