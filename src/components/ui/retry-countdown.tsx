"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

export interface RetryCountdownProps {
  /** Total seconds remaining (from server). When undefined/<=0, renders nothing. */
  seconds?: number;
  /** Called when countdown reaches zero. */
  onElapsed?: () => void;
  className?: string;
}

function format(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Visible countdown for a real server-provided retry window.
 * Renders nothing when no genuine retry time exists.
 */
export function RetryCountdown({ seconds, onElapsed, className }: RetryCountdownProps) {
  const [remaining, setRemaining] = useState<number | null>(
    typeof seconds === "number" && seconds > 0 ? Math.ceil(seconds) : null,
  );

  useEffect(() => {
    if (typeof seconds !== "number" || seconds <= 0) {
      setRemaining(null);
      return;
    }
    setRemaining(Math.ceil(seconds));
  }, [seconds]);

  useEffect(() => {
    if (remaining === null) return;
    if (remaining <= 0) {
      onElapsed?.();
      return;
    }
    const id = window.setTimeout(() => setRemaining((r) => (r === null ? null : r - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [remaining, onElapsed]);

  if (remaining === null || remaining <= 0) return null;

  return (
    <span
      aria-live="polite"
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 font-label text-label-md tabular-nums text-on-surface-muted",
        className,
      )}
    >
      Try again in {format(remaining)}
    </span>
  );
}
