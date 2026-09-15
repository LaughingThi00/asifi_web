import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "border-line-strong bg-surface text-ink placeholder:text-faint focus:border-focus focus-visible:ring-focus/25 min-h-11 w-full rounded-md border px-3 text-base shadow-[inset_0_1px_0_oklch(0_0_0/0.03)] transition-[border-color,box-shadow] focus:outline-none focus-visible:ring-2 sm:text-sm",
        "disabled:bg-subtle disabled:text-muted disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}
