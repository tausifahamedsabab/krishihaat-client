"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

import { useOnlineStatus } from "@/lib/hooks/use-online-status";

/**
 * Slim sticky amber offline banner (matches KrishiHaat "You're offline" design).
 * Rendered only when the browser reports offline. Disappears automatically on reconnect.
 */
export function OfflineBanner() {
  const online = useOnlineStatus();
  const [dismissedForSession, setDismissedForSession] = useState(false);

  // When we come back online, reset any manual dismissal so a future offline event shows again.
  useEffect(() => {
    if (online) setDismissedForSession(false);
  }, [online]);

  if (online || dismissedForSession) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sticky top-0 z-[90] border-b border-accent/30 bg-accent-tint px-page-margin py-2.5 text-on-accent-tint"
    >
      <div className="mx-auto flex w-full max-w-content items-center justify-center gap-2 text-center">
        <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="font-label text-label-md">
          You&apos;re offline — check your internet connection. We&apos;ll reconnect automatically.
        </p>
        <button
          type="button"
          onClick={() => setDismissedForSession(true)}
          className="ml-2 rounded-full px-2 py-0.5 text-label-sm underline underline-offset-2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
