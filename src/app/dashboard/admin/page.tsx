"use client";

import { useCallback, useEffect, useState } from "react";
import { Banknote, LayoutGrid, PackagePlus, ShieldCheck, Sprout, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatBdt } from "@/components/features/batches/batch-card";
import { StatCard } from "@/components/features/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { AdminApiError, getAdminStats, type AdminStats, type TrendPoint } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

function TrendChart({ title, points, format }: { title: string; points: TrendPoint[]; format: (value: number) => string }) {
  const valueOf = (point: TrendPoint) => point.revenue || point.count;

  if (points.every((point) => valueOf(point) === 0)) {
    return (
      <Card>
        <CardContent className="py-6">
          <h2 className="font-title text-title-md font-semibold text-on-surface">{title}</h2>
          <p className="mt-4 text-body-md text-on-surface-muted">No activity in the last 14 days yet.</p>
        </CardContent>
      </Card>
    );
  }

  const chartData = points.map((point) => ({
    label: new Date(`${point.date}T00:00:00Z`).toLocaleDateString("en-GB", {
      day: "2-digit",
      timeZone: "UTC",
    }),
    value: valueOf(point),
  }));

  return (
    <Card>
      <CardContent className="py-6">
        <h2 className="font-title text-title-md font-semibold text-on-surface">{title}</h2>
        <p className="text-label-sm text-on-surface-muted">Last 14 days</p>
        <div className="mt-5 h-48" role="img" aria-label={`${title} bar chart for the last 14 days`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} interval={1} />
              <YAxis hide />
              <Tooltip formatter={(value) => format(Number(value))} />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminOverviewPage() {
  const { token, refreshToken } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const loadStats = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setStats(await getAdminStats(token));
    } catch (loadError) {
      setError(
        loadError instanceof AdminApiError ? loadError.message : "Admin statistics could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadStats();
  }, [loadStats, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Overview</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Marketplace Operations
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Users, batches, orders and validated revenue across KrishiHaat. Revenue counts validated payments only.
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
          <span className="sr-only">Loading admin statistics…</span>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Users"
              value={String(stats.users.total)}
              sublabel={`${stats.users.buyers} buyers · ${stats.users.admins} admins`}
              icon={<Users className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Pending Operators"
              value={String(stats.users.pendingOperators)}
              sublabel={`${stats.users.verifiedOperators} verified operators`}
              icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Open Batches"
              value={String(stats.batches.open)}
              sublabel={`${stats.batches.soldOut} sold out · ${stats.batches.total} total`}
              icon={<PackagePlus className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Valid Revenue"
              value={formatBdt(stats.revenue.validatedRevenue)}
              sublabel={`${stats.revenue.validatedCount} validated payments`}
              icon={<Banknote className="h-5 w-5" aria-hidden="true" />}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Active Crops"
              value={String(stats.crops.active)}
              icon={<Sprout className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Total Orders"
              value={String(stats.orders.total)}
              sublabel={`${stats.orders.paid} paid`}
              icon={<LayoutGrid className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Dispatched / Delivered"
              value={`${stats.batches.dispatched} / ${stats.batches.delivered}`}
              icon={<PackagePlus className="h-5 w-5" aria-hidden="true" />}
            />
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            <TrendChart
              title="Orders per day"
              points={stats.trends.ordersByDay}
              format={(value) => String(value)}
            />
            <TrendChart
              title="Validated revenue per day (BDT)"
              points={stats.trends.revenueByDay}
              format={(value) => formatBdt(value)}
            />
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            <Card>
              <CardContent className="py-6">
                <h2 className="font-title text-title-md font-semibold">Recent orders</h2>
                {stats.recentActivity.orders.length === 0 ? (
                  <p className="mt-3 text-body-md text-on-surface-muted">No orders yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {stats.recentActivity.orders.map((order) => (
                      <li key={order.id} className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-on-surface">
                            {order.batchTitle || order.batch.title || "Harvest batch"}
                          </span>
                          <span className="text-label-sm tabular-nums text-on-surface-muted">
                            {order.quantityKg} kg · {formatBdt(order.totalAmount)}
                          </span>
                        </span>
                        <StatusBadge status={order.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="py-6">
                <h2 className="font-title text-title-md font-semibold">Recent payments</h2>
                {stats.recentActivity.payments.length === 0 ? (
                  <p className="mt-3 text-body-md text-on-surface-muted">No payments yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {stats.recentActivity.payments.map((payment) => (
                      <li key={payment.id} className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate font-mono text-label-md text-on-surface">
                            {payment.tranId ?? "No tran ID"}
                          </span>
                          <span className="text-label-sm tabular-nums text-on-surface-muted">
                            {formatBdt(payment.amount)} {payment.currency}
                          </span>
                        </span>
                        <StatusBadge status={payment.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="py-6">
                <h2 className="font-title text-title-md font-semibold">Recent users</h2>
                {stats.recentActivity.users.length === 0 ? (
                  <p className="mt-3 text-body-md text-on-surface-muted">No users yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {stats.recentActivity.users.map((user) => (
                      <li key={user.id} className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-on-surface">{user.name}</span>
                          <span className="block truncate text-label-sm text-on-surface-muted">{user.email}</span>
                        </span>
                        <span className={cn("shrink-0")}>
                          <StatusBadge status={user.isVerified ? "Verified" : user.role} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          {stats.users.total === 0 ? (
            <EmptyState
              className="mt-6"
              title="No marketplace activity yet"
              description="Statistics will appear here as users, batches, orders and payments are created."
            />
          ) : null}
        </>
      )}
    </div>
  );
}
