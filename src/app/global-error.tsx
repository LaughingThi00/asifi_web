"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-canvas text-ink grid min-h-dvh place-items-center p-4">
        <main className="border-line bg-surface max-w-md rounded-lg border p-6">
          <h1 className="font-display text-3xl">This page stopped working</h1>
          <p className="text-muted mt-3">
            Try the page again. If it still fails, return later or contact support.
          </p>
          <button
            type="button"
            onClick={reset}
            className="bg-accent text-accent-ink mt-6 min-h-11 rounded-md px-4 text-sm font-semibold"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
