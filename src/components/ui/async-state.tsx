import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type AsyncStateProps = {
  kind: "loading" | "empty" | "error";
  title: string;
  description?: string;
  compact?: boolean;
  action?: { label: string; onClick: () => void };
  icon?: ReactNode;
  className?: string;
};

export function AsyncState({
  kind,
  title,
  description,
  compact = false,
  action,
  icon,
  className,
}: AsyncStateProps) {
  const defaultIcon =
    kind === "loading" ? (
      <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
    ) : kind === "error" ? (
      <AlertCircle aria-hidden="true" />
    ) : (
      <Inbox aria-hidden="true" />
    );

  return (
    <div
      className={cn(
        "text-muted flex gap-3",
        compact
          ? "items-start py-3 text-sm"
          : "min-h-40 flex-col items-center justify-center py-10 text-center",
        kind === "error" && "text-danger",
        className,
      )}
      role={kind === "error" ? "alert" : "status"}
      aria-live={kind === "error" ? "assertive" : "polite"}
    >
      <span className="shrink-0 [&_svg]:size-5">{icon ?? defaultIcon}</span>
      <div className={compact ? "min-w-0" : "max-w-md"}>
        <p className="text-ink font-semibold">{title}</p>
        {description ? <p className="mt-1 text-sm">{description}</p> : null}
        {action ? (
          <Button className="mt-4" size="sm" variant="secondary" onClick={action.onClick}>
            {action.label}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function LoadingState(props: Omit<AsyncStateProps, "kind">) {
  return <AsyncState kind="loading" {...props} />;
}

export function EmptyState(props: Omit<AsyncStateProps, "kind">) {
  return <AsyncState kind="empty" {...props} />;
}

export function ErrorState(props: Omit<AsyncStateProps, "kind">) {
  return <AsyncState kind="error" {...props} />;
}
