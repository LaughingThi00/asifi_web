"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { clearCsrfToken, getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";
import { replaceDocument } from "@/lib/navigation/document-navigation";

export function LogoutButton() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    setError(null);
    try {
      unwrapApiResult(await getBrowserApiClient().POST("/auth/logout"));
      clearCsrfToken();
      replaceDocument("/login");
    } catch (caught) {
      setError(errorMessage(caught));
      setPending(false);
    }
  }

  return (
    <div>
      <Button
        type="button"
        size="sm"
        variant="quiet"
        onClick={() => void logout()}
        disabled={pending}
      >
        <LogOut aria-hidden="true" />
        {pending ? "Logging out…" : "Log out"}
      </Button>
      {error ? (
        <p className="text-danger mt-1 max-w-52 text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
