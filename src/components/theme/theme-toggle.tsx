"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Tooltip } from "@/components/ui/tooltip";

function subscribeToTheme(onStoreChange: () => void): () => void {
  window.addEventListener("base:theme-change", onStoreChange);
  return () => window.removeEventListener("base:theme-change", onStoreChange);
}

function isDarkTheme(): boolean {
  return document.documentElement.dataset.theme === "dark";
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribeToTheme, isDarkTheme, () => false);

  function toggle() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    window.localStorage.setItem("base.theme.v1", next ? "dark" : "light");
    window.dispatchEvent(new Event("base:theme-change"));
  }

  const label = dark ? "Use light appearance" : "Use dark appearance";
  return (
    <Tooltip label={label}>
      <button
        type="button"
        onClick={toggle}
        className="text-muted hover:bg-subtle hover:text-ink inline-flex size-11 items-center justify-center rounded-md transition-colors active:scale-[0.96]"
        aria-label={label}
      >
        {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </button>
    </Tooltip>
  );
}
