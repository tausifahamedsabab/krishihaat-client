"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Clock3,
  PackagePlus,
} from "lucide-react";

import { StatCard } from "@/components/features/stat-card";
import { OrderTypeBadge } from "@/components/features/orders/order-type-badge";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { BuyerApiError, getBuyerStats, type BuyerStats } from "@/lib/api/buyer";
import { formatBdt } from "@/components/features/batches/batch-card";

export default function BuyerOverviewPage() {
  const { user, token, refreshToken } = useAuth();
  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const loadStats = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getBuyerStats(token);
      setStats(data);
    } catch (loadError) {
      setError(
        loadError instanceof BuyerApiError
          ? loadError.message
          : "Your dashboard statistics could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadStats();
  }, [loadStats, retryCount]);

  const firstName = user?.name.split(/\s+/)[0] ?? "there";

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Overview</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Good morning, {firstName}
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Your seasonal pre-orders and payments, updated from your orders.
      </p>

      {error ? (
        <div className="mt-8">
          <ErrorState
            message={error}
            action={
              <Button variant="outline" onClick={() => void handleRetry()}>
                Retry
              </Button>
            }
          />
        </div>
      ) : loading || !stats ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <span className="sr-only">Loading your statistics…</span>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={String(stats.totalOrders)}
              icon={<PackagePlus className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Active Orders"
              value={String(stats.activeOrders)}
              sublabel={`${stats.pendingOrders} pending payment`}
              icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Total Kg Purchased"
              value={`${stats.totalKgPurchased.toLocaleString("en-US")} kg`}
              sublabel={`${stats.paidOrders} paid orders`}
              icon={<BadgeCheck className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Total Spent"
              value={formatBdt(stats.totalPaidAmount)}
              sublabel="SSLCommerz validated payments"
              icon={<Banknote className="h-5 w-5" aria-hidden="true" />}
            />
          </div>

          <Card className="mt-6">
            <CardContent className="py-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md font-semibold text-on-surface">
                  Recent Orders
                </h2>
                <Button href="/dashboard/user/orders" variant="outline" size="sm">
                  View all
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              {stats.recentOrders.length === 0 ? (
                <EmptyState
                  className="mt-5 border-0 bg-cream"
                  title="No pre-orders yet"
                  description="When you pre-order a harvest, it will appear here with its payment and delivery status."
                  action={<Button href="/batches">Explore Open Batches</Button>}
                />
              ) : (
                <ul className="mt-5 divide-y divide-border">
                  {stats.recentOrders.map((order) => (
                    <li key={order.id} className="flex flex-wrap items-center gap-3 py-3">
                      <span className="min-w-0 flex-1">
                        <Link
                          href="/dashboard/user/orders"
                          className="block truncate font-title text-title-md font-semibold text-on-surface hover:text-primary"
                        >
                          {order.batchTitle || order.batch.title || "Harvest batch"}
                        </Link>
                        <span className="text-label-md tabular-nums text-on-surface-muted">
                          {order.quantityKg} kg · {formatBdt(order.totalAmount)} ·{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <OrderTypeBadge orderType={order.orderType} />
                        <StatusBadge status={order.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Card className="mt-6">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div>
            <h2 className="font-title text-title-md font-semibold">Looking for your next harvest?</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              New seasonal batches open regularly — reserve early before they sell out.
            </p>
          </div>
          <Button href="/batches">Explore Open Batches</Button>
        </CardContent>
      </Card>
    </div>
  );
}
