import type { ReactNode } from "react";

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-accent font-mono text-xs tracking-[0.14em] uppercase">{eyebrow}</p>
        ) : null}
        <h1 className="balanced font-display mt-2 text-4xl leading-tight sm:text-5xl">{title}</h1>
        {description ? <p className="pretty text-muted mt-3 max-w-2xl">{description}</p> : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </header>
  );
}
