import { PageHeading } from "@/components/layout/page-heading";
import {
  DeleteAccountControl,
  PasswordChangeForm,
  SessionManager,
} from "@/features/account/security-controls";

export default function SecurityPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeading
        eyebrow="Account"
        title="Security"
        description="Manage password and server-issued sessions. Credentials never enter browser storage."
      />
      <div className="mt-10 grid gap-12">
        <section aria-labelledby="password-title">
          <h2 id="password-title" className="text-xl font-semibold">
            Password
          </h2>
          <div className="mt-5">
            <PasswordChangeForm />
          </div>
        </section>
        <section aria-labelledby="sessions-title">
          <h2 id="sessions-title" className="text-xl font-semibold">
            Active sessions
          </h2>
          <p className="text-muted mt-2 text-sm">Revoke any device you no longer recognize.</p>
          <div className="mt-5">
            <SessionManager />
          </div>
        </section>
        <section className="border-danger border-s-2 ps-5" aria-labelledby="delete-title">
          <h2 id="delete-title" className="text-xl font-semibold">
            Delete account
          </h2>
          <p className="text-muted mt-2 max-w-xl text-sm">
            This asks the server to remove the account and associated product data according to the
            product retention policy.
          </p>
          <div className="mt-5">
            <DeleteAccountControl />
          </div>
        </section>
      </div>
    </main>
  );
}
