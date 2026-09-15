"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";

export function VerifyEmailPanel({ token }: { token?: string | undefined }) {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    token ? "Checking your link…" : "This verification link is missing its token.",
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    void getBrowserApiClient()
      .POST("/auth/verify-email", { body: { token } })
      .then((result) => unwrapApiResult(result))
      .then(() => {
        if (active) {
          setStatus("success");
          setMessage("Email verified. You can continue to your workspace.");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setStatus("error");
          setMessage(errorMessage(error));
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="grid gap-5">
      <p className={status === "error" ? "text-danger" : "text-ink"} role="status">
        {message}
      </p>
      {status === "success" ? (
        <Button asChild>
          <Link href="/dashboard">Continue</Link>
        </Button>
      ) : null}
      {status === "error" ? (
        <Button asChild variant="secondary">
          <Link href="/login">Return to login</Link>
        </Button>
      ) : null}
    </div>
  );
}
