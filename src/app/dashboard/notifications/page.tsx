"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BellOff, CircleAlert, RefreshCw } from "lucide-react";

import { CategoryIcon } from "@/components/dashboard/notification-bell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import {
  fetchNotifications,
  markAllNotificationsRead,
  NOTIFICATION_CATEGORIES,
  NotificationApiError,
  type NotificationCategory,
  type NotificationFeed,
  type NotificationItem,
} from "@/lib/api/notifications";
import { emitNotificationsChanged, subscribeNotificationsChanged } from "@/lib/notifications-events";
import { formatAbsoluteTime, formatRelativeTime } from "@/lib/relative-time";
import { cn } from "@/lib/utils";

const PAGE_FEED_LIMIT = 50;

export default function NotificationsCenterPage() {
  const router = useRouter();
  const { token, refreshToken } = useAuth();

  const [feed, setFeed] = useState<NotificationFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingRead, setMarkingRead] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [category, setCategory] = useState<NotificationCategory | null>(null);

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
        const data = await fetchNotifications(accessToken, {
          limit: PAGE_FEED_LIMIT,
          category: category ?? undefined,
          unreadOnly,
        });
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
    [token, refreshToken, category, unreadOnly],
  );

  useEffect(() => {
    mountedRef.current = true;
    void load();

    const unsubscribe = subscribeNotificationsChanged(() => void load({ quiet: true }));
    return () => {
      mountedRef.current = false;
      unsubscribe();
    };
  }, [load]);

  async function handleMarkAllRead() {
    if (markingRead) return;
    setMarkingRead(true);
    try {
      const accessToken = token ?? (await refreshToken());
      if (!accessToken) return;
      await markAllNotificationsRead(accessToken);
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
    router.push(item.actionUrl);
  }

  const unreadCount = feed?.summary.unread ?? 0;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Notifications</p>
          <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
            Notification Center
          </h1>
          <p className="mt-2 text-body-lg text-on-surface-muted">
            Recent order, payment and batch updates for your account.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} aria-hidden="true" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => void handleMarkAllRead()} loading={markingRead} disabled={unreadCount === 0}>
            Mark all as read
          </Button>
        </div>
      </div>

      <div className="mt-6 rounded-md border border-border bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
            Show
          </span>
          <FilterPill active={!unreadOnly} onClick={() => setUnreadOnly(false)}>
            All
          </FilterPill>
          <FilterPill active={unreadOnly} onClick={() => setUnreadOnly(true)}>
            Unread{unreadCount > 0 ? ` (${unreadCount})` : ""}
          </FilterPill>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
            Category
          </span>
          <FilterPill active={category === null} onClick={() => setCategory(null)}>
            All categories
          </FilterPill>
          {NOTIFICATION_CATEGORIES.map((option) => (
            <FilterPill
              key={option}
              active={category === option}
              onClick={() => setCategory(category === option ? null : option)}
            >
              <span className="capitalize">{option}</span>
            </FilterPill>
          ))}
        </div>
        <p className="mt-3 text-label-sm text-on-surface-muted">
          This page shows your most recent notifications only; older events are not archived.
        </p>
      </div>

      <div className="mt-6">
        {error ? (
          <ErrorState
            message={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Retry
              </Button>
            }
          />
        ) : loading && !feed ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <span className="sr-only">Loading notifications…</span>
          </div>
        ) : !feed || feed.notifications.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title={unreadOnly || category ? "No notifications match these filters" : "No notifications yet"}
            description={
              unreadOnly || category
                ? "Try clearing the filters to see all recent notifications."
                : "Order, payment and batch updates will appear here as they happen."
            }
            action={
              unreadOnly || category ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setUnreadOnly(false);
                    setCategory(null);
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button href="/dashboard/user">Back to dashboard</Button>
              )
            }
          />
        ) : (
          <ul className="space-y-3">
            {feed.notifications.map((item) => (
              <li key={item.id}>
                <Card
                  className={cn(
                    "overflow-hidden transition-shadow hover:shadow-card-hover",
                    !item.isRead && "border-primary/30 bg-sage/20",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className="flex w-full items-start gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:p-5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage text-primary"
                    >
                      <CategoryIcon category={item.category} className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={cn("text-title-md text-on-surface", !item.isRead && "font-semibold")}>
                          {item.title}
                        </span>
                        {!item.isRead ? (
                          <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-on-accent">
                            New
                          </span>
                        ) : null}
                        <span className="rounded-full bg-neutral-tint px-2 py-0.5 text-label-sm font-semibold capitalize text-on-neutral-tint">
                          {item.category}
                        </span>
                      </span>
                      <span className="mt-1 block text-body-md text-on-surface-muted">{item.message}</span>
                      <span className="mt-1.5 block text-label-sm text-on-surface-muted">
                        <time dateTime={item.createdAt}>{formatRelativeTime(item.createdAt)}</time>
                        <span aria-hidden="true"> · </span>
                        <span>{formatAbsoluteTime(item.createdAt)}</span>
                      </span>
                    </span>
                  </button>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {feed && feed.notifications.length > 0 ? (
        <p className="mt-6 flex items-center justify-center gap-1.5 text-label-md text-on-surface-muted">
          <CircleAlert className="h-4 w-4" aria-hidden="true" />
          Showing {feed.notifications.length} of {feed.summary.total} recent notifications
        </p>
      ) : null}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-label-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        active
          ? "bg-primary text-white"
          : "border border-border bg-cream text-on-surface hover:bg-sage/70",
      )}
    >
      {children}
    </button>
  );
}
