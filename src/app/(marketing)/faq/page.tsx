import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({ title: "FAQ", path: "/faq" });

const questions = [
  [
    "Does this repository authenticate users?",
    "No. It renders authentication flows and sends credentialed requests. The NestJS server sets HttpOnly cookies and validates every session.",
  ],
  [
    "Can a product remove organizations or payments?",
    "Yes. Central feature configuration controls the surface area. Remove disabled feature routes and generated contract operations during project initialization.",
  ],
  [
    "Where do plans and prices live?",
    "On the server. The web app formats the catalog, entitlements, usage, and action costs returned by the API.",
  ],
  [
    "Does offline mode cache account data?",
    "No. The service worker caches only the offline shell and immutable public assets. Auth, admin, payments, media, and API requests stay on the network.",
  ],
];

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
      <h1 className="font-display text-5xl sm:text-6xl">Questions with architectural answers.</h1>
      <div className="border-line mt-12 border-t">
        {questions.map(([question, answer]) => (
          <details key={question} className="group border-line border-b py-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:hidden">
              {question}
              <span className="text-accent group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="pretty text-muted max-w-2xl pe-8 pb-2">{answer}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
