"use client";

import * as ToastPrimitive from "@radix-ui/react-toast";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useSyncExternalStore, type ReactNode } from "react";
import { Button, IconButton } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export type ToastVariant = "success" | "error" | "warning" | "info";

export type ToastOptions = {
  id?: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: { label: string; onClick: () => void };
  dismissible?: boolean;
  duration?: number;
  persistent?: boolean;
};

type ToastRecord = ToastOptions & { id: string; variant: ToastVariant };
type ToastMessage = string | Omit<ToastOptions, "id">;

const MAX_VISIBLE_TOASTS = 4;
const listeners = new Set<() => void>();
let records: ToastRecord[] = [];
let nextId = 0;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return records;
}

function publish(variant: ToastVariant, options: ToastOptions): string {
  const id = options.id ?? `toast-${++nextId}`;
  const next = { ...options, id, variant };
  const index = records.findIndex((record) => record.id === id);
  records =
    index >= 0
      ? records.map((record) => (record.id === id ? next : record))
      : [next, ...records].slice(0, MAX_VISIBLE_TOASTS);
  emit();
  return id;
}

function resolveMessage<T>(message: ToastMessage | ((value: T) => ToastMessage), value: T) {
  const resolved = typeof message === "function" ? message(value) : message;
  return typeof resolved === "string" ? { title: resolved } : resolved;
}

export const toast = {
  success: (options: ToastOptions) => publish("success", options),
  error: (options: ToastOptions) => publish("error", options),
  warning: (options: ToastOptions) => publish("warning", options),
  info: (options: ToastOptions) => publish("info", options),
  dismiss(id: string) {
    records = records.filter((record) => record.id !== id);
    emit();
  },
  dismissAll() {
    records = [];
    emit();
  },
  async promise<T>(
    request: Promise<T>,
    messages: {
      id?: string;
      loading: ToastMessage;
      success: ToastMessage | ((value: T) => ToastMessage);
      error: ToastMessage | ((error: unknown) => ToastMessage);
    },
  ): Promise<T> {
    const id = publish("info", {
      ...resolveMessage(messages.loading, undefined),
      ...(messages.id ? { id: messages.id } : {}),
    });
    try {
      const result = await request;
      publish("success", { ...resolveMessage(messages.success, result), id });
      return result;
    } catch (error) {
      publish("error", { ...resolveMessage(messages.error, error), id, persistent: true });
      throw error;
    }
  },
};

const visuals = {
  success: { icon: CheckCircle2, className: "border-success/40 bg-success/10 text-success" },
  error: { icon: XCircle, className: "border-danger/40 bg-danger/10 text-danger" },
  warning: { icon: AlertTriangle, className: "border-warning/50 bg-warning/10 text-warning" },
  info: { icon: Info, className: "border-info/40 bg-info/10 text-info" },
} as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const toasts = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {children}
      {toasts.map((item) => {
        const visual = visuals[item.variant];
        const StatusIcon = visual.icon;
        return (
          <ToastPrimitive.Root
            key={item.id}
            type={item.variant === "error" ? "foreground" : "background"}
            duration={item.persistent ? 2_147_483_647 : (item.duration ?? 5_000)}
            onOpenChange={(open) => {
              if (!open) toast.dismiss(item.id);
            }}
            role={item.variant === "error" ? "alert" : "status"}
            className={cn(
              "bg-raised border-line data-[state=closed]:animate-out data-[state=open]:animate-in grid grid-cols-[auto_1fr_auto] items-start gap-x-3 rounded-lg border p-4 shadow-[var(--shadow-high)] data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] motion-safe:transition-[transform,opacity]",
              visual.className,
            )}
          >
            <span className="mt-0.5 [&_svg]:size-5">
              {item.icon ?? <StatusIcon aria-hidden="true" />}
            </span>
            <div className="min-w-0">
              <ToastPrimitive.Title className="text-ink font-semibold">
                {item.title}
              </ToastPrimitive.Title>
              {item.description ? (
                <ToastPrimitive.Description className="text-muted mt-1 text-sm">
                  {item.description}
                </ToastPrimitive.Description>
              ) : null}
              {item.action ? (
                <ToastPrimitive.Action altText={item.action.label} asChild>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="mt-3"
                    onClick={item.action.onClick}
                  >
                    {item.action.label}
                  </Button>
                </ToastPrimitive.Action>
              ) : null}
            </div>
            {item.dismissible !== false ? (
              <ToastPrimitive.Close asChild>
                <IconButton
                  type="button"
                  variant="quiet"
                  className="-me-2 -mt-2 size-9 min-h-9"
                  aria-label={`Dismiss ${item.title}`}
                >
                  <X aria-hidden="true" />
                </IconButton>
              </ToastPrimitive.Close>
            ) : null}
          </ToastPrimitive.Root>
        );
      })}
      <ToastPrimitive.Viewport className="safe-top fixed inset-x-3 top-3 z-[var(--z-toast)] grid max-h-[calc(100dvh-6rem)] gap-3 outline-none sm:start-auto sm:end-4 sm:w-[min(24rem,calc(100vw-2rem))]" />
    </ToastPrimitive.Provider>
  );
}
