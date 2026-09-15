import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand/brand-mark";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[0.72fr_1.28fr]">
      <aside className="border-line bg-ink text-canvas hidden border-e p-10 lg:flex lg:flex-col">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <BrandMark className="border-canvas/30 text-canvas bg-transparent" />
          Web Base
        </Link>
        <div className="mt-auto max-w-md">
          <p className="text-canvas/60 font-mono text-xs tracking-[0.14em] uppercase">
            Security boundary
          </p>
          <p className="font-display mt-4 text-4xl leading-tight">
            Credentials belong to the server. This screen only starts the conversation.
          </p>
        </div>
      </aside>
      <section className="flex min-h-dvh items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-10 inline-flex min-h-11 items-center gap-2 font-semibold lg:hidden"
          >
            <BrandMark />
            Web Base
          </Link>
          <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">{eyebrow}</p>
          <h1 className="balanced font-display mt-3 text-4xl leading-tight sm:text-5xl">{title}</h1>
          <p className="pretty text-muted mt-3">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  );
}
