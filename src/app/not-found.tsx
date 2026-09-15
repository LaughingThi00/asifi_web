import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="max-w-md">
        <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">404 / Not found</p>
        <h1 className="font-display mt-4 text-5xl">This page is not here.</h1>
        <p className="text-muted mt-4">Check the address or return to the public site.</p>
        <Button asChild className="mt-7">
          <Link href="/">Return home</Link>
        </Button>
      </div>
    </main>
  );
}
