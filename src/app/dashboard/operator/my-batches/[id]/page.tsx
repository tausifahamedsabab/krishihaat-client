"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Banknote,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  PackageOpen,
  Scale,
} from "lucide-react";

import { formatBdt } from "@/components/features/batches/batch-card";
import {
  OrderTypeBadge,
  PreorderStateBadge,
  formatAllocationDeadline,
} from "@/components/features/orders/order-type-badge";
import { StatCard } from "@/components/features/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import {
  OperatorApiError,
  addBatchStock,
  listBatchOrders,
  type BatchOrdersResult,
} from "@/lib/api/operator";

export default function OperatorBatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = params.id;
  const { token, refreshToken } = useAuth();

  const [result, setResult] = useState<BatchOrdersResult | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [stockKg, setStockKg] = useState("");
  const [addingStock, setAddingStock] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [stockSuccess, setStockSuccess] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await listBatchOrders(token, batchId, { page, limit: 10 }));
    } catch (loadError) {
      setError(
        loadError instanceof OperatorApiError
          ? loadError.message
          : "Batch orders could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, batchId, page]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  async function handleAddStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    const quantityKg = Number(stockKg);
    if (!Number.isInteger(quantityKg) || quantityKg <= 0) {
      setStockError("Enter a whole number of kilograms greater than zero.");
      return;
    }

    setAddingStock(true);
    setStockError(null);
    setStockSuccess(null);
    try {
      const response = await addBatchStock(token, batchId, quantityKg);
      setStockKg("");
      const message =
        `Stock updated: ${response.batch.availableKg} kg available. ` +
        `${response.allocation.allocated.length} preorder(s) allocated, ` +
        `${response.allocation.released} expired allocation(s) released.`;
      setStockSuccess(message);
      toast.success("Stock added", { description: message });
      await loadOrders();
    } catch (stockFailure) {
      const message =
        stockFailure instanceof OperatorApiError
          ? stockFailure.message
          : "Stock could not be added.";
      setStockError(message);
      toast.error("Stock could not be added", { description: message });
    } finally {
      setAddingStock(false);
    }
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Batch Orders</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        {result?.batch.title ?? "Batch Orders"}
      </h1>
      <p className="mt-2 text-body-lg text-on-surface-muted">
        Buyers who ordered this batch, with payment status from validated records.
      </p>

      {result && !error ? (
        <Card className="mt-6">
          <div className="space-y-3 p-5">
            <h2 className="font-headline text-headline-md font-semibold text-on-surface">
              Add incoming stock
            </h2>
            <p className="text-body-md text-on-surface-muted">
              New stock is offered to the oldest queued preorders first. Available now:{" "}
              <span className="font-semibold tabular-nums text-on-surface">
                {result.batch.availableKg} kg
              </span>
              .
            </p>
            {result.batch.status === "open" || result.batch.status === "dispatched" ? (
              <form onSubmit={handleAddStock} className="flex flex-wrap items-end gap-3">
                <Field
                  label="Quantity (kg)"
                  htmlFor="stock-arrival-kg"
                  required
                  className="w-full max-w-xs"
                >
                  <Input
                    id="stock-arrival-kg"
                    type="number"
                    min={1}
                    step={1}
                    value={stockKg}
                    onChange={(event) => setStockKg(event.target.value)}
                  />
                </Field>
                <Button type="submit" loading={addingStock}>
                  Add stock
                </Button>
              </form>
            ) : (
              <p className="text-label-md text-on-surface-muted">
                Stock can only be added to open or dispatched batches.
              </p>
            )}
            {stockError ? (
              <p role="alert" className="rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
                {stockError}
              </p>
            ) : null}
            {stockSuccess ? (
              <p role="status" className="rounded-xl bg-sage px-4 py-3 text-body-md text-primary-deep">
                {stockSuccess}
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}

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
      ) : loading || !result ? (
        <div className="mt-8 space-y-3" aria-busy="true">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <span className="sr-only">Loading batch orders…</span>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={String(result.summary.totalOrders)}
              icon={<PackageOpen className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Quantity Ordered"
              value={`${result.summary.totalQuantityKg} kg`}
              icon={<Scale className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Kg Left"
              value={`${result.batch.availableKg} kg`}
              sublabel={`${result.summary.pendingOrders} pending payment`}
              icon={<PackageCheck className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              label="Paid Revenue"
              value={formatBdt(result.summary.paidRevenue)}
              sublabel={`${result.summary.paidOrders} paid orders`}
              icon={<Banknote className="h-5 w-5" aria-hidden="true" />}
            />
          </div>

          {result.data.length === 0 ? (
            <EmptyState
              className="mt-6"
              title="No orders for this batch yet"
              description="When buyers pre-order this batch, their orders and payment statuses will appear here."
              action={<Button href="/dashboard/operator/my-batches">Back to my batches</Button>}
            />
          ) : (
            <>
              <Card className="mt-6 hidden overflow-hidden lg:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-body-md">
                    <thead>
                      <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                        <th scope="col" className="px-5 py-3">Buyer</th>
                        <th scope="col" className="px-5 py-3">Quantity</th>
                        <th scope="col" className="px-5 py-3">Total</th>
                        <th scope="col" className="px-5 py-3">Order Status</th>
                        <th scope="col" className="px-5 py-3">Payment</th>
                        <th scope="col" className="px-5 py-3">Ordered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {result.data.map((order) => (
                        <tr key={order.id} className="hover:bg-sage/40">
                          <th scope="row" className="px-5 py-4 font-semibold text-on-surface">
                            {order.buyer.name}
                            <span className="block text-label-sm font-normal text-on-surface-muted">
                              {order.buyer.email ?? "—"} · {order.buyer.phone ?? order.buyerPhone ?? "—"}
                              <span className="block text-label-sm text-on-surface-muted">
                                {order.deliveryDistrict ?? "—"} · {order.deliveryAddress ?? "—"}
                              </span>
                            </span>
                          </th>
                          <td className="px-5 py-4 tabular-nums">{order.quantityKg} kg</td>
                          <td className="px-5 py-4 font-semibold tabular-nums">{formatBdt(order.totalAmount)}</td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <OrderTypeBadge orderType={order.orderType} />
                              <PreorderStateBadge preorderState={order.preorderState} />
                              <StatusBadge status={order.status} />
                            </div>
                            {order.preorderState === "allocated" && order.allocationExpiresAt ? (
                              <span className="mt-1 block text-label-sm text-danger">
                                Pay by {formatAllocationDeadline(order.allocationExpiresAt)}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-5 py-4">
                            {order.paymentStatus ? (
                              <StatusBadge status={order.paymentStatus} />
                            ) : (
                              <span className="text-on-surface-muted">No payment yet</span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-on-surface-muted">
                            {new Date(order.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <div className="mt-6 space-y-3 lg:hidden">
                {result.data.map((order) => (
                  <Card key={order.id}>
                    <div className="space-y-2 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-title text-title-md font-semibold text-on-surface">{order.buyer.name}</h2>
                        <div className="flex flex-wrap justify-end gap-2">
                          <OrderTypeBadge orderType={order.orderType} />
                          <PreorderStateBadge preorderState={order.preorderState} />
                          <StatusBadge status={order.status} />
                        </div>
                      </div>
                      {order.preorderState === "allocated" && order.allocationExpiresAt ? (
                        <p className="text-label-sm text-danger">
                          Pay by {formatAllocationDeadline(order.allocationExpiresAt)}
                        </p>
                      ) : null}
                      <p className="text-label-md tabular-nums text-on-surface-muted">
                        {order.quantityKg} kg · {formatBdt(order.totalAmount)}
                        {order.paymentStatus ? ` · Payment: ${order.paymentStatus}` : " · No payment yet"}
                      </p>
                      <p className="text-label-sm text-on-surface-muted">
                        {order.buyer.email ?? "—"} · {order.buyer.phone ?? order.buyerPhone ?? "—"} · {order.deliveryDistrict} · {order.deliveryAddress}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-label-md tabular-nums text-on-surface-muted" aria-live="polite">
                  Showing {result.data.length} of {result.pagination.total} orders
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))}>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= result.pagination.totalPages}
                    onClick={() => setPage((v) => Math.min(result.pagination.totalPages, v + 1))}
                  >
                    Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
