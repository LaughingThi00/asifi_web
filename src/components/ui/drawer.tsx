"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export function DrawerContent({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)] data-[state=closed]:opacity-0 data-[state=open]:opacity-100 motion-safe:transition-opacity" />
      <DialogPrimitive.Content
        className={cn(
          "safe-bottom bg-raised fixed inset-x-0 bottom-0 z-50 max-h-[min(88dvh,48rem)] overflow-y-auto rounded-t-lg p-5 shadow-[var(--shadow-high)] outline-none data-[state=closed]:translate-y-4 data-[state=closed]:opacity-0 data-[state=open]:translate-y-0 data-[state=open]:opacity-100 motion-safe:transition-[transform,opacity] sm:inset-x-auto sm:end-4 sm:bottom-4 sm:w-[min(28rem,calc(100vw-2rem))] sm:rounded-lg",
          className,
        )}
        {...props}
      >
        <div
          className="bg-line-strong mx-auto mb-4 h-1 w-10 rounded-full sm:hidden"
          aria-hidden="true"
        />
        {children}
        <DialogPrimitive.Close
          className="text-muted hover:bg-subtle hover:text-ink absolute end-3 top-3 inline-flex size-11 items-center justify-center rounded-md"
          aria-label="Close drawer"
        >
          <X aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DrawerTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title className={cn("pe-12 text-xl font-semibold", className)} {...props} />
  );
}

export function DrawerDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description className={cn("text-muted mt-2 text-sm", className)} {...props} />
  );
}
