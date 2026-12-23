"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  tone?: "primary" | "destructive";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Optional extra content (e.g. a reason field) between the description and the actions. */
  children?: ReactNode;
}

/** Accessible confirmation modal used before destructive dashboard actions. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-primary-deep/50" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-md border border-border bg-surface p-6 shadow-card-hover">
        <h2 id="confirm-dialog-title" className="font-headline text-headline-md font-semibold text-on-surface">
          {title}
        </h2>
        {description ? <div className="mt-2 text-body-md text-on-surface-muted">{description}</div> : null}
        {children ? <div className="mt-4">{children}</div> : null}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
