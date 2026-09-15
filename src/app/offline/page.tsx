import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <Panel className="max-w-md text-center">
        <WifiOff className="text-muted mx-auto size-8" aria-hidden="true" />
        <h1 className="font-display mt-4 text-3xl">You are offline</h1>
        <p className="text-muted mt-3">
          Reconnect to load this page. Sensitive app data is not stored offline.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Return home</Link>
        </Button>
      </Panel>
    </main>
  );
}
