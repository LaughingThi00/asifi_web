import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { OAuthButtons } from "@/features/auth/components/oauth-buttons";
import { createPageMetadata } from "@/lib/seo/metadata";
import { safeInternalPath } from "@/lib/security/urls";

export const metadata: Metadata = createPageMetadata({
  title: "Log in",
  path: "/login",
  noIndex: true,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const returnTo = safeInternalPath(next);
  return (
    <AuthShell
      eyebrow="Account access"
      title="Welcome back."
      description="Use the account managed by your server."
    >
      <OAuthButtons returnTo={returnTo} />
      <LoginForm returnTo={returnTo} />
    </AuthShell>
  );
}
