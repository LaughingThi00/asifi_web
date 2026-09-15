"use client";

import { Button } from "@/components/ui/button";

export function PrivacySettingsButton() {
  return (
    <Button
      type="button"
      variant="secondary"
      onClick={() => {
        window.localStorage.removeItem("base.analytics-consent.v1");
        window.location.reload();
      }}
    >
      Review analytics choice
    </Button>
  );
}
