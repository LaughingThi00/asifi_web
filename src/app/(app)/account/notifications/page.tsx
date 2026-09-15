import { PageHeading } from "@/components/layout/page-heading";
import {
  NotificationCenter,
  NotificationPreferences,
} from "@/features/notifications/notification-center";

export default function NotificationsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Account"
        title="Notifications"
        description="Read state and delivery preferences are saved by the server."
      />
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <section aria-labelledby="inbox-title">
          <h2 id="inbox-title" className="text-xl font-semibold">
            Inbox
          </h2>
          <div className="mt-5">
            <NotificationCenter />
          </div>
        </section>
        <section aria-labelledby="preferences-title">
          <h2 id="preferences-title" className="text-xl font-semibold">
            Preferences
          </h2>
          <div className="mt-5">
            <NotificationPreferences />
          </div>
        </section>
      </div>
    </main>
  );
}
