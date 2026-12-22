import type { ComponentType, ReactNode } from "react";
import { CircleAlert, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  /** Heading shown above the description. */
  title?: string;
  /** Human-readable description of the problem. Keep it calm and non-technical. */
  message: string;
  /** Optional icon rendered inside the status circle. Defaults to CircleAlert. */
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  /** Custom action node (e.g. a Link/Button). Rendered below the message. */
  action?: ReactNode;
  /** Convenience retry handler. When provided, renders a retry button. */
  onRetry?: () => void;
  /** Label for the built-in retry button. */
  retryLabel?: string;
  /** Shows a loading state and disables the built-in retry button. */
  retrying?: boolean;
  className?: string;
}

/**
 * Inline card-level error fallback (matches KrishiHaat inline error state).
 * Use inside a page section when data could not be loaded but the rest of the
 * page can still render.
 */
export function ErrorState({
  title = "Something went wrong",
  message,
  icon: Icon = CircleAlert,
  action,
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-md border border-border bg-surface px-6 py-10 text-center shadow-card sm:px-8",
        className,
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-tint text-on-danger-tint">
        <Icon className="h-6 w-6" aria-hidden={true} />
      </span>
      <div className="space-y-1">
        <h3 className="font-headline text-headline-md font-semibold text-on-surface">
          {title}
        </h3>
        <p className="mx-auto max-w-md text-pretty font-body text-body-md text-on-surface-muted">
          {message}
        </p>
      </div>
      {action || onRetry ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onRetry ? (
            <Button type="button" onClick={onRetry} loading={retrying} disabled={retrying}>
              {!retrying ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : null}
              {retryLabel}
            </Button>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
