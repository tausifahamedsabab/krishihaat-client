"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Banknote,
  CalendarClock,
  PackageCheck,
  PackageOpen,
  PackagePlus,
  Sprout,
  Truck,
} from "lucide-react";

import { BatchCard, formatBdt } from "@/components/features/batches/batch-card";
import { BatchGrid } from "@/components/features/batches/batch-grid";
import { StatCard } from "@/components/features/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { toBatchCardData } from "@/lib/api/batches";
import { OperatorApiError, getOperatorStats, type OperatorStats } from "@/lib/api/operator";

export default function OperatorOverviewPage() {
  const { user, token, refreshToken } = useAuth();
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isVerified = user?.isVerified ?? false;

  const loadStats = useCallback(async () => {
    if (!token || !isVerified) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setStats(await getOperatorStats(token));
    } catch (loadError) {
      setError(
        loadError instanceof OperatorApiError
          ? loadError.message
          : "Operator statistics could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, isVerified]);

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
        {user?.farmName ?? "Operator Overview"}
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Your harvest batches, orders and earnings at a glance. Revenue counts paid orders only.
      </p>

      {!isVerified ? (
        <Card className="mt-8">
          <CardContent className="py-8">
            <h2 className="font-headline text-headline-md font-semibold text-on-surface">
              Your account is waiting for admin verification.
            </h2>
            <p className="mt-2 max-w-2xl text-body-md text-on-surface-muted">
              You can create batches after you are verified. Make sure your farm / group name is in
              your profile so an admin can verify your group.
            </p>
            <Button href="/dashboard/profile" variant="outline" className="mt-4">
              Go to profile
            </Button>
          </CardContent>
        </Card>
      ) : error ? (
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
          <span className="sr-only">Loading operator statistics…</span>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Batches"
              value={String(stats.totalBatches)}
              sublabel={`${stats.soldOutBatches} sold out`}
              icon={<PackagePlus className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Open Batches"
              value={String(stats.openBatches)}
              sublabel={`${stats.dispatchedBatches} dispatched · ${stats.deliveredBatches} delivered`}
              icon={<Truck className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Total Kg Sold"
              value={`${stats.totalKgSold.toLocaleString("en-US")} kg`}
              sublabel={`${stats.totalOrders} orders`}
              icon={<PackageCheck className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Total Revenue"
              value={formatBdt(stats.paidRevenue)}
              sublabel="Validated payments only"
              icon={<Banknote className="h-5 w-5" aria-hidden="true" />}
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/dashboard/operator/add-batch">
              <Sprout className="h-4 w-4" aria-hidden="true" />
              Add Harvest Batch
            </Button>
            <Button href="/dashboard/operator/my-batches" variant="outline">
              <PackageOpen className="h-4 w-4" aria-hidden="true" />
              View my batches
            </Button>
          </div>

          <h2 className="mt-10 flex items-center gap-2 font-headline text-headline-md font-semibold text-on-surface">
            <CalendarClock className="h-5 w-5 text-primary" aria-hidden="true" />
            Recent batches
          </h2>
          {stats.recentBatches.length === 0 ? (
            <EmptyState
              className="mt-5"
              title="No batches yet"
              description="Create your first harvest batch to start receiving pre-orders."
              action={<Button href="/dashboard/operator/add-batch">Add Harvest Batch</Button>}
            />
          ) : (
            <div className="mt-5">
              <BatchGrid>
                {stats.recentBatches.map((batch) => (
                  <BatchCard key={batch.id} batch={toBatchCardData(batch)} />
                ))}
              </BatchGrid>
            </div>
          )}
        </>
      )}

      <Card className="mt-8">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div>
            <h2 className="font-title text-title-md font-semibold">Batch orders</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              Open a batch to see its buyers, quantities and payment statuses.
            </p>
          </div>
          <Button href="/dashboard/operator/my-batches" variant="outline">
            View batch orders
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
