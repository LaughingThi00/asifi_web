import { NotificationCenter } from "@/features/notifications/notification-center";

export default function AdminNotificationsPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <h1 className="mb-6 text-3xl font-semibold">Thông báo</h1>
      <NotificationCenter />
    </main>
  );
}
