import type { ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  sublabel?: string;
  delta?: string;
  deltaDirection?: "up" | "down";
  className?: string;
}

export function StatCard({
  label,
  value,
  icon,
  sublabel,
  delta,
  deltaDirection = "up",
  className,
}: StatCardProps) {
  const DeltaIcon = deltaDirection === "up" ? TrendingUp : TrendingDown;

  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage text-primary">
          {icon}
        </span>
        {delta ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-1 text-label-sm font-semibold",
              deltaDirection === "up"
                ? "bg-sage text-primary-deep"
                : "bg-danger-tint text-on-danger-tint",
            )}
          >
            <DeltaIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {delta}
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
        {label}
      </p>
      <p className="mt-1 font-headline text-headline-md font-semibold tabular-nums text-on-surface">
        {value}
      </p>
      {sublabel ? <p className="mt-1 text-label-sm text-on-surface-muted">{sublabel}</p> : null}
    </Card>
  );
}
