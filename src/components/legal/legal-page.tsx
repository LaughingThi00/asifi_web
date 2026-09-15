import type { ReactNode } from "react";

export function LegalPage({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <header>
        <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">Legal template</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl">{title}</h1>
        <p className="pretty text-muted mt-5 text-lg">{summary}</p>
      </header>
      <article className="text-ink [&_p]:text-muted [&_ul]:text-muted mt-12 space-y-10 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-5">
        {children}
      </article>
    </main>
  );
}
