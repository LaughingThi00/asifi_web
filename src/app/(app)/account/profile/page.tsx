import { PageHeading } from "@/components/layout/page-heading";
import { ProfileForm } from "@/features/account/profile-form";
import { requireUser } from "@/features/auth/server/session";

export default async function ProfilePage() {
  const session = await requireUser();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Account"
        title="Profile"
        description="Identity shown across the product. The server validates every update."
      />
      <section className="mt-10">
        <ProfileForm name={session.user.name} email={session.user.email} />
      </section>
    </main>
  );
}
