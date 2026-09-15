import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { OAuthButtons } from "@/features/auth/components/oauth-buttons";
import { SignupForm } from "@/features/auth/components/signup-form";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Create account",
  path: "/signup",
  noIndex: true,
});

export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="New account"
      title="Set up your workspace."
      description="The server validates the account, terms, and verification state."
    >
      <OAuthButtons />
      <SignupForm />
    </AuthShell>
  );
}
