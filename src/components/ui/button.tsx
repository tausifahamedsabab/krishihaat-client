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

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white shadow-card hover:bg-primary-hover focus-visible:ring-accent",
  secondary: "bg-sage text-primary-deep hover:bg-sage/70 focus-visible:ring-accent",
  accent:
    "bg-accent text-on-accent hover:bg-accent/90 focus-visible:ring-accent",
  outline:
    "border border-border bg-surface text-primary hover:bg-sage/60 focus-visible:ring-accent",
  ghost: "text-primary hover:bg-sage/60 focus-visible:ring-accent",
  destructive:
    "bg-danger text-white hover:bg-danger/90 focus-visible:ring-accent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-label-md",
  default: "h-11 px-6 text-label-lg",
  lg: "h-12 px-8 text-label-lg",
  icon: "h-11 w-11 p-0",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-label font-semibold transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:opacity-50";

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
    return (
      <Link href={href} className={classes} aria-disabled={disabled || loading}>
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
