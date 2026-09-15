import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Features",
  path: "/features",
  description: "The reusable frontend boundaries included in Web Base.",
});

const groups = [
  {
    number: "01",
    title: "Server contract",
    items: [
      "OpenAPI synchronization",
      "Generated immutable types",
      "Typed browser and server fetch clients",
      "CSRF middleware",
    ],
  },
  {
    number: "02",
    title: "Product surfaces",
    items: [
      "Marketing and legal routes",
      "Auth and account flows",
      "Responsive application shell",
      "Dense admin workspace",
    ],
  },
  {
    number: "03",
    title: "Commercial seams",
    items: [
      "Paddle checkout boundary",
      "Pay2S pending and polling states",
      "Server-returned plans and entitlements",
      "Billing portal handoff",
    ],
  },
  {
    number: "04",
    title: "Production baseline",
    items: [
      "Conservative PWA caching",
      "Security headers and safe URLs",
      "Consent-aware analytics",
      "Unit, component, and browser tests",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">Included</p>
        <h1 className="balanced font-display mt-4 text-5xl leading-tight sm:text-6xl">
          A base that states what it owns.
        </h1>
        <p className="pretty text-muted mt-5 text-lg">
          Every module has a boundary, a configuration point, and a testable failure state.
        </p>
      </header>
      <div className="border-line mt-16 border-t">
        {groups.map((group) => (
          <section
            key={group.number}
            className="border-line grid gap-5 border-b py-8 md:grid-cols-[4rem_1fr_1fr]"
          >
            <span className="text-faint font-mono text-xs">{group.number}</span>
            <h2 className="text-xl font-semibold">{group.title}</h2>
            <ul className="text-muted grid gap-3">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
