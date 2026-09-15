import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "Access denied", noIndex: true });

export default function ForbiddenPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="max-w-md">
        <p className="text-danger font-mono text-xs tracking-[0.14em] uppercase">
          403 / Access denied
        </p>
        <h1 className="font-display mt-4 text-5xl">The server did not grant access.</h1>
        <p className="text-muted mt-4">
          Return to your workspace. If you need this area, ask an administrator to review your role.
        </p>
        <Button asChild className="mt-7">
          <Link href="/dashboard">Return to dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
