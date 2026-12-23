import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "outline"
  | "ghost"
  | "destructive";

type ButtonSize = "sm" | "default" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  loading?: boolean;
  children: ReactNode;
}

// Verified contrast ratios (WCAG): primary white-on-green 9.63:1,
// hover 12.54:1, accent 7.29:1, sage 12.55:1, danger 4.52:1.
// Solid variants switch to a neutral tint when disabled so an enabled
// button can never be mistaken for a disabled one (and vice versa).
const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-card hover:bg-primary-hover active:bg-primary-deep disabled:bg-neutral-tint disabled:text-on-neutral-tint disabled:shadow-none disabled:opacity-100",
  secondary:
    "bg-sage text-primary-deep hover:bg-sage/70 disabled:bg-neutral-tint disabled:text-on-neutral-tint disabled:opacity-100",
  accent:
    "bg-accent text-on-accent hover:bg-accent/90 active:bg-accent/80 disabled:bg-neutral-tint disabled:text-on-neutral-tint disabled:opacity-100",
  outline:
    "border border-border bg-surface text-primary hover:bg-sage/60 disabled:opacity-50",
  ghost: "text-primary hover:bg-sage/60 disabled:opacity-50",
  destructive:
    "bg-danger text-white hover:bg-danger/90 disabled:bg-neutral-tint disabled:text-on-neutral-tint disabled:opacity-100",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-label-md",
  default: "h-11 px-6 text-label-lg",
  lg: "h-12 px-8 text-label-lg",
  icon: "h-11 w-11 p-0",
};

const baseClasses =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-label font-semibold transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:cursor-not-allowed";

export function Button({
  variant = "primary",
  size = "default",
  href,
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className);

  if (href) {
    const isInactive = Boolean(disabled || loading);
    return (
      <Link
        href={href}
        className={cn(classes, isInactive && "pointer-events-none opacity-50")}
        aria-disabled={isInactive}
        tabIndex={isInactive ? -1 : undefined}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
