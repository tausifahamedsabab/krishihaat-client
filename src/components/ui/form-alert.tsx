import type { ReactNode } from "react";
import { AlertTriangle, CircleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export type FormAlertVariant = "error" | "warning";

export interface FormAlertProps {
  variant?: FormAlertVariant;
  /** Short heading. */
  title: string;
  /** Supporting description. Keep it calm and non-technical. */
  description?: string;
  /** Optional list of specific field issues. */
  items?: string[];
  /** Extra content (e.g. links or actions). */
  children?: ReactNode;
  className?: string;
}

const variantStyles: Record<
  FormAlertVariant,
  { container: string; iconWrap: string; icon: typeof CircleAlert; role: "alert" | "status"; live: "assertive" | "polite" }
> = {
  error: {
    container: "border-danger/25 bg-danger-tint/70 text-on-danger-tint",
    iconWrap: "text-danger",
    icon: CircleAlert,
    role: "alert",
    live: "assertive",
  },
  warning: {
    container: "border-accent/30 bg-accent-tint/70 text-on-accent-tint",
    iconWrap: "text-on-accent-tint",
    icon: AlertTriangle,
    role: "status",
    live: "polite",
  },
};

/**
 * Form-level error/warning banner (matches KrishiHaat form alert pattern).
 * Place above form fields to summarize issues. Do not pass raw technical errors.
 */
export function FormAlert({
  variant = "error",
  title,
  description,
  items,
  children,
  className,
}: FormAlertProps) {
  const styles = variantStyles[variant];
  const Icon = styles.icon;

  return (
    <div
      role={styles.role}
      aria-live={styles.live}
      aria-atomic="true"
      className={cn(
        "flex items-start gap-3 rounded-sm border p-4",
        styles.container,
        className,
      )}
    >
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", styles.iconWrap)} aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        <p className="font-label text-label-lg">{title}</p>
        {description ? <p className="text-pretty font-body text-body-sm">{description}</p> : null}
        {items && items.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 font-body text-body-sm">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        {children}
      </div>
    </div>
  );
}
