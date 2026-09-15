import { cn } from "@/lib/utils/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "border-line-strong bg-surface text-ink relative inline-flex size-8 items-center justify-center rounded-sm border font-mono text-[0.65rem] font-bold tracking-tight",
        className,
      )}
      aria-hidden="true"
    >
      <span className="bg-ink absolute inset-y-1 start-1 w-px" />
      B/
      <span className="bg-accent absolute inset-y-1 end-1 w-px" />
    </span>
  );
}
