import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-accent text-accent-ink shadow-[var(--shadow-low)] hover:bg-accent-hover",
        secondary: "border border-line-strong bg-surface text-ink hover:bg-subtle",
        quiet: "bg-transparent text-ink hover:bg-subtle",
        danger: "bg-danger text-white hover:brightness-90",
      },
      size: {
        sm: "min-h-10 px-3 text-sm",
        md: "min-h-11 px-4",
        icon: "size-11 min-h-11 px-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    pending?: boolean;
    pendingLabel?: string;
  };

export function Button({
  className,
  variant,
  size,
  asChild,
  pending = false,
  pendingLabel,
  children,
  disabled,
  ...props
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot
        className={cn(buttonVariants({ variant, size }), className)}
        aria-busy={pending || undefined}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      aria-busy={pending || undefined}
      disabled={disabled || pending}
      {...props}
    >
      {pending ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : null}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

type IconButtonProps = Omit<ButtonProps, "aria-label"> & { "aria-label": string };

export function IconButton({ "aria-label": label, ...props }: IconButtonProps) {
  return <Button size="icon" aria-label={label} {...props} />;
}
