import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type BadgeTone =
  | "green"
  | "solid"
  | "amber"
  | "danger"
  | "info"
  | "neutral"
  | "orange";

const toneClasses: Record<BadgeTone, string> = {
  green: "bg-sage text-primary-deep",
  solid: "bg-primary text-white",
  amber: "bg-accent-tint text-on-accent-tint",
  danger: "bg-danger-tint text-on-danger-tint",
  info: "bg-info-tint text-on-info-tint",
  neutral: "bg-neutral-tint text-on-neutral-tint",
  orange: "bg-orange-tint text-on-orange-tint",
};

export interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "green", dot = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

const statusToneMap: Record<string, { tone: BadgeTone; label: string }> = {
  open: { tone: "green", label: "Open" },
  dispatched: { tone: "info", label: "Dispatched" },
  delivered: { tone: "solid", label: "Delivered" },
  cancelled: { tone: "neutral", label: "Cancelled" },
  canceled: { tone: "neutral", label: "Cancelled" },
  soldout: { tone: "danger", label: "Sold Out" },
  sold_out: { tone: "danger", label: "Sold Out" },
  pending: { tone: "amber", label: "Pending" },
  confirmed: { tone: "green", label: "Confirmed" },
  unpaid: { tone: "neutral", label: "Unpaid" },
  valid: { tone: "green", label: "VALID" },
  pending_payment: { tone: "amber", label: "Pending Payment" },
  paid: { tone: "solid", label: "Paid" },
  failed: { tone: "danger", label: "Failed" },
  initiated: { tone: "neutral", label: "Initiated" },
  validated: { tone: "green", label: "Validated" },
  refund_pending: { tone: "orange", label: "Refund Pending" },
  refunded: { tone: "neutral", label: "Refunded" },
  verified: { tone: "green", label: "Verified" },
  unverified: { tone: "neutral", label: "Unverified" },
  few_left: { tone: "amber", label: "Few kg left" },
};

export interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.trim().toLowerCase().replace(/\s+/g, "_");
  const mapped = statusToneMap[key];

  return (
    <Badge tone={mapped?.tone ?? "neutral"} dot className={className}>
      {label ?? mapped?.label ?? status}
    </Badge>
  );
}
