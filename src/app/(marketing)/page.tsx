import Link from "next/link";
import { ArrowRight, FileCheck2, KeyRound, RadioTower } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const boundaries = [
  {
    label: "Contract",
    title: "Generate, do not transcribe",
    copy: "NestJS OpenAPI produces immutable TypeScript types and a typed fetch client.",
  },
  {
    label: "Session",
    title: "Cookies stay out of JavaScript",
    copy: "HttpOnly credentials and in-memory CSRF handling keep browser storage harmless.",
  },
  {
    label: "Authority",
    title: "Display server decisions",
    copy: "Plans, permissions, action costs, and payment status remain server-owned.",
  },
];

export default function HomePage() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: siteConfig.name,
          url: siteConfig.canonicalUrl,
          description: siteConfig.description,
        }}
      />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] lg:px-8 lg:py-32">
        <div>
          <p className="text-accent font-mono text-xs font-semibold tracking-[0.14em] uppercase">
            Frontend field manual / v0.1
          </p>
          <h1 className="balanced font-display mt-5 max-w-4xl text-[clamp(3rem,8vw,6.8rem)] leading-[0.94] tracking-[-0.045em]">
            A frontend foundation with clear limits.
          </h1>
          <p className="pretty text-muted mt-7 max-w-2xl text-lg leading-relaxed">
            Build product UI quickly without moving authentication, billing, permissions, or media
            security into the browser.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/signup">
                Open the app <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/features">Inspect the foundation</Link>
            </Button>
          </div>
        </div>

        <aside className="border-ink self-end border-s-2 ps-6" aria-label="Architecture summary">
          <p className="text-muted font-mono text-xs tracking-[0.12em] uppercase">Request path</p>
          <ol className="mt-5 space-y-5">
            {["NestJS OpenAPI", "Generated contract", "Typed fetch", "Server-first UI"].map(
              (step, index) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] items-center gap-3">
                  <span className="text-faint font-mono text-xs">0{index + 1}</span>
                  <span className="font-semibold">{step}</span>
                </li>
              ),
            )}
          </ol>
        </aside>
      </section>

      <section className="border-line bg-surface border-y" aria-labelledby="boundaries-title">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-[0.65fr_1.35fr]">
            <div>
              <p className="text-accent font-mono text-xs tracking-[0.12em] uppercase">
                Three boundaries
              </p>
              <h2
                id="boundaries-title"
                className="balanced font-display mt-3 text-4xl leading-tight sm:text-5xl"
              >
                Hard to drift. Easy to adapt.
              </h2>
            </div>
            <div className="divide-line border-line divide-y border-y">
              {boundaries.map((item, index) => (
                <article key={item.label} className="grid gap-3 py-6 sm:grid-cols-[3rem_1fr]">
                  <span className="text-faint font-mono text-xs">0{index + 1}</span>
                  <div>
                    <Badge>{item.label}</Badge>
                    <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                    <p className="pretty text-muted mt-2 max-w-xl">{item.copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        aria-labelledby="included-title"
      >
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 id="included-title" className="font-display text-4xl">
              Ready at the seams
            </h2>
            <p className="pretty text-muted mt-3 max-w-md">
              Representative flows are functional, while provider and product decisions stay
              replaceable.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: KeyRound,
                title: "Account",
                copy: "Login, recovery, session management, CSRF, OAuth entry points.",
              },
              {
                icon: RadioTower,
                title: "Operations",
                copy: "Admin shell, audit-oriented tables, notifications, health states.",
              },
              {
                icon: FileCheck2,
                title: "Delivery",
                copy: "PWA, SEO, monitoring, tests, CI, and project handoff docs.",
              },
            ].map(({ icon: Icon, title, copy }) => (
              <article key={title}>
                <Icon className="text-accent size-5" strokeWidth={1.8} aria-hidden="true" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="pretty text-muted mt-2 text-sm leading-relaxed">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
