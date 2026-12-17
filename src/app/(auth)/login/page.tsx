import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { createPageMetadata } from "@/lib/seo/metadata";
import { safeInternalPath } from "@/lib/security/urls";

export const metadata: Metadata = createPageMetadata({
  title: "Đăng nhập",
  path: "/login",
  noIndex: true,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const returnTo = safeInternalPath(next, "/admin");
  return (
    <AuthShell
      eyebrow="Asianature"
      title="Đăng nhập quản trị"
      description="Dùng tài khoản quản trị đã được cấp."
    >
      <LoginForm returnTo={returnTo} />
    </AuthShell>
  );
}
