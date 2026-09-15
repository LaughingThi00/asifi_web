import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "border-line bg-surface rounded-lg border p-5 shadow-[var(--shadow-low)]",
        className,
      )}
      {...props}
    />
  );
}
