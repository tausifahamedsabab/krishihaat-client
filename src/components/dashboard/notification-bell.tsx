"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  CircleAlert,
  Package,
  RefreshCw,
  Shield,
  ShieldCheck,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import {
  fetchNotifications,
  markAllNotificationsRead,
  type NotificationCategory,
  type NotificationFeed,
  type NotificationItem,
  NotificationApiError,
} from "@/lib/api/notifications";
import { emitNotificationsChanged, subscribeNotificationsChanged } from "@/lib/notifications-events";
import { formatAbsoluteTime, formatRelativeTime } from "@/lib/relative-time";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 60_000;
const BELL_FEED_LIMIT = 10;

const CATEGORY_ICONS: Record<NotificationCategory, LucideIcon> = {
  order: Package,
  payment: Wallet,
  operator: ShieldCheck,
  batch: Truck,
  admin: Shield,
};

export function CategoryIcon({ category, className }: { category: NotificationCategory; className?: string }) {
  const Icon = CATEGORY_ICONS[category] ?? Bell;
  return <Icon className={className} aria-hidden="true" />;
}

export function NotificationBell() {
  const router = useRouter();
  const { token, refreshToken } = useAuth();

  const [open, setOpen] = useState(false);
  const [feed, setFeed] = useState<NotificationFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingRead, setMarkingRead] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);

  const load = useCallback(
    async (options: { quiet?: boolean } = {}) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      if (!options.quiet) setLoading(true);

      try {
        const accessToken = token ?? (await refreshToken());
        if (!accessToken) {
          if (mountedRef.current) setError("Please sign in again to see notifications.");
          return;
        }
        const data = await fetchNotifications(accessToken, { limit: BELL_FEED_LIMIT });
        if (mountedRef.current) {
          setFeed(data);
          setError(null);
        }
      } catch (loadError) {
        if (mountedRef.current) {
          setError(
            loadError instanceof NotificationApiError
              ? loadError.message
              : "Notifications could not be loaded right now.",
          );
        }
      } finally {
        inFlightRef.current = false;
        if (mountedRef.current && !options.quiet) setLoading(false);
      }
    },
    [token, refreshToken],
  );

  // Initial load, modest polling while the dashboard is mounted, and
  // refresh whenever another component marks notifications read.
  useEffect(() => {
    mountedRef.current = true;
    void load({ quiet: true });

    const interval = setInterval(() => void load({ quiet: true }), POLL_INTERVAL_MS);
    const unsubscribe = subscribeNotificationsChanged(() => void load({ quiet: true }));

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
      unsubscribe();
    };
  }, [load]);

  // Refresh whenever the popover opens.
  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  // Escape closes (and returns focus), outside pointer-down closes.
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const unreadCount = feed?.summary.unread ?? 0;

  async function handleMarkAllRead() {
    if (markingRead) return;
    setMarkingRead(true);
    try {
      const accessToken = token ?? (await refreshToken());
      if (!accessToken) return;
      const result = await markAllNotificationsRead(accessToken);
      setFeed((current) =>
        current
          ? {
              notifications: current.notifications.map((item) => ({ ...item, isRead: true })),
              summary: { ...current.summary, unread: result.unread, read: result.read, total: result.total },
            }
          : current,
      );
      emitNotificationsChanged();
      await load({ quiet: true });
    } catch (markError) {
      setError(
        markError instanceof NotificationApiError
          ? markError.message
          : "Notifications could not be marked as read.",
      );
    } finally {
      setMarkingRead(false);
    }
  }

  function handleItemClick(item: NotificationItem) {
    setOpen(false);
    router.push(item.actionUrl);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={open}
        aria-controls="notification-popover"
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-11 w-11 items-center justify-center rounded-full text-primary transition-colors hover:bg-sage/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold tabular-nums text-on-accent"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id="notification-popover"
          role="region"
          aria-label="Notifications"
          className="fixed inset-x-4 top-[4.25rem] z-50 origin-top rounded-md border border-border bg-surface shadow-card-hover sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="font-title text-title-md font-semibold text-on-surface">Notifications</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void load()}
                aria-label="Refresh notifications"
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-muted hover:bg-sage/70 hover:text-primary"
              >
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} aria-hidden="true" />
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void handleMarkAllRead()}
                loading={markingRead}
                disabled={unreadCount === 0}
              >
                Mark all read
              </Button>
            </div>
          </div>

          <div className="max-h-[min(26rem,70vh)] overflow-y-auto">
            {loading && !feed ? (
              <div className="space-y-3 p-4" aria-busy="true">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <span className="sr-only">Loading notifications…</span>
              </div>
            ) : error ? (
              <div role="alert" className="p-6 text-center">
                <CircleAlert className="mx-auto h-6 w-6 text-danger" aria-hidden="true" />
                <p className="mt-2 text-body-md text-on-surface-muted">{error}</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => void load()}>
                  Retry
                </Button>
              </div>
            ) : !feed || feed.notifications.length === 0 ? (
              <div className="p-8 text-center">
                <BellOff className="mx-auto h-8 w-8 text-on-surface-muted" aria-hidden="true" />
                <p className="mt-3 font-title text-title-md font-semibold text-on-surface">
                  You’re all caught up
                </p>
                <p className="mt-1 text-body-sm text-on-surface-muted">
                  New order, payment or batch updates will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {feed.notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-sage/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                        !item.isRead && "bg-sage/30",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage text-primary"
                      >
                        <CategoryIcon category={item.category} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "truncate text-label-lg text-on-surface",
                              !item.isRead && "font-semibold",
                            )}
                          >
                            {item.title}
                          </span>
                          {!item.isRead ? (
                            <span
                              aria-label="Unread"
                              className="h-2 w-2 shrink-0 rounded-full bg-accent"
                            />
                          ) : null}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-body-sm text-on-surface-muted">
                          {item.message}
                        </span>
                        <span className="mt-1 flex items-center gap-1.5 text-label-sm capitalize text-on-surface-muted">
                          <span className="rounded-full bg-neutral-tint px-2 py-0.5 font-semibold text-on-neutral-tint">
                            {item.category}
                          </span>
                          <time dateTime={item.createdAt} title={formatAbsoluteTime(item.createdAt)}>
                            {formatRelativeTime(item.createdAt)}
                          </time>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-border p-2">
            <Link
              href="/dashboard/notifications"
              onClick={() => setOpen(false)}
              className="block rounded-full px-4 py-2 text-center text-label-lg font-semibold text-primary hover:bg-sage/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
