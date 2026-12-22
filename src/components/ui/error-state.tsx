import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-danger/30 bg-danger-tint px-6 py-14 text-center",
        className,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-danger">
        <CircleAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-headline text-headline-md font-semibold text-on-danger-tint">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-body-md text-on-danger-tint/80">{message}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
