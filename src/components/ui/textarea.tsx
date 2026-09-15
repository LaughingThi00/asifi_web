import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "border-line-strong bg-surface text-ink placeholder:text-faint focus:border-focus focus-visible:ring-focus/25 min-h-32 w-full resize-y rounded-md border px-3 py-2.5 text-base focus:outline-none focus-visible:ring-2 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}
