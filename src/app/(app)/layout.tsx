import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/features/auth/server/session";
import { SessionRefreshBridge } from "@/features/auth/components/session-refresh-bridge";
import { NotificationRealtimeBridge } from "@/features/notifications/notification-realtime-bridge";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Workspace", noIndex: true });

export default async function ProtectedAppLayout({ children }: { children: ReactNode }) {
  const session = await requireUser();
  return (
    <>
      <NotificationRealtimeBridge />
      <SessionRefreshBridge />
      <AppShell session={session}>{children}</AppShell>
    </>
  );
}
