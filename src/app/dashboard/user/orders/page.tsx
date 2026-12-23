"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, ChevronRight, PackageOpen } from "lucide-react";
import { toast } from "sonner";

import { formatBdt } from "@/components/features/batches/batch-card";
import {
  OrderTypeBadge,
  PreorderStateBadge,
  formatAllocationDeadline,
} from "@/components/features/orders/order-type-badge";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { BuyerApiError, listBuyerOrders, type BuyerOrder } from "@/lib/api/buyer";
import { PaymentApiError, initiatePayment } from "@/lib/api/payments";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Payment is only possible when the server allows it: queued preorders wait
 * for stock allocation (the server rejects them anyway), and legacy
 * preorders without queue state keep the original immediate-payment flow.
 */
function canPay(order: BuyerOrder): boolean {
  if (order.status !== "pending") return false;
  if (order.orderType !== "preorder") return true;
  if (!order.preorderState) return true;
  return order.preorderState === "allocated";
}

export default function BuyerOrdersPage() {
  const searchParams = useSearchParams();
  const { token, refreshToken } = useAuth();

  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorRetryAfter, setErrorRetryAfter] = useState<number | undefined>(undefined);
  const [retryCount, setRetryCount] = useState(0);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setErrorRetryAfter(undefined);
    try {
      const result = await listBuyerOrders(token, { page, limit: 10, status: status || undefined });
      setOrders(result.data);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
      setSelectedId((current) =>
        current && result.data.some((order) => order.id === current)
          ? current
          : (result.data[0]?.id ?? null),
      );
    } catch (loadError) {
      if (loadError instanceof BuyerApiError) {
        setError(loadError.message);
        setErrorRetryAfter(loadError.retryAfterSeconds);
      } else {
        setError("Your orders could not be loaded.");
      }
    } finally {
      setLoading(false);
    }
  }, [token, page, status]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  async function handleRetryPayment(orderId: string) {
    const accessToken = token ?? (await refreshToken());
    if (!accessToken) {
      setPayError("Please sign in again to continue to payment.");
      return;
    }
    setPayingOrderId(orderId);
    setPayError(null);
    try {
      const result = await initiatePayment(accessToken, orderId);
      window.location.href = result.gatewayUrl;
    } catch (payFailure) {
      const message =
        payFailure instanceof PaymentApiError
          ? payFailure.message
          : "Payment could not be started. Please try again.";
      setPayError(message);
      toast.error("Payment could not be started", { description: message });
      setPayingOrderId(null);
    }
  }

  const selectedOrder = orders.find((order) => order.id === selectedId) ?? null;
  const justCreated = searchParams.get("created") === "1";

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">My Orders</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Your Orders
      </h1>
      <p className="mt-2 text-body-lg text-on-surface-muted">
        Only your own orders are shown here. Stock is reserved for fulfilment only after payment validation.
      </p>

      {justCreated ? (
        <p role="status" className="mt-5 rounded-xl bg-sage px-4 py-3 text-body-md text-primary-deep">
          Order saved. If the payment window did not open, use “Retry payment” on a pending order to
          continue to secure SSLCommerz checkout.
        </p>
      ) : null}

      {payError ? (
        <p role="alert" className="mt-5 rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
          {payError}
        </p>
      ) : null}

      <div className="mt-6 max-w-xs">
        <Field label="Status" htmlFor="orders-status">
          <Select
            id="orders-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {error ? (
        <div className="mt-6">
          <ErrorState
            message={error}
            onRetry={() => void handleRetry()}
            retryAfterSeconds={errorRetryAfter}
          />
        </div>
      ) : loading ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <span className="sr-only">Loading your orders…</span>
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={PackageOpen}
          title="No orders found"
          description={
            status
              ? "No orders match this status yet. Try another filter."
              : "You have not ordered a harvest yet. Browse open batches to reserve your share."
          }
          action={<Button href="/batches">Browse Harvests</Button>}
        />
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-body-md">
                <thead>
                  <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th scope="col" className="px-5 py-3">Batch</th>
                    <th scope="col" className="px-5 py-3">Quantity</th>
                    <th scope="col" className="px-5 py-3">Total</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3">Ordered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedId(order.id)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-sage/40",
                        order.id === selectedId && "bg-sage/50",
                      )}
                    >
                      <th scope="row" className="px-5 py-4 font-semibold text-on-surface">
                        <span className="flex flex-wrap items-center gap-2">
                          {order.image ? (
                            <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border">
                              <Image src={order.image} alt="" fill sizes="40px" className="object-cover" />
                            </span>
                          ) : null}
                          {order.batchTitle || order.batch.title || "Harvest batch"}
                          <OrderTypeBadge orderType={order.orderType} />
                        </span>
                        <span className="block text-label-sm font-normal text-on-surface-muted">
                          {order.cropName || order.batch.cropName} · {order.batch.district ?? order.deliveryDistrict}
                        </span>
                        {order.harvestDate ? (
                          <span className="block text-label-sm font-normal text-on-surface-muted">
                            Harvest {formatDate(order.harvestDate)}
                          </span>
                        ) : null}
                      </th>
                      <td className="px-5 py-4 tabular-nums">{order.quantityKg} kg</td>
                      <td className="px-5 py-4 font-semibold tabular-nums">{formatBdt(order.totalAmount)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={order.status} />
                          <StatusBadge status={order.paymentStatus} />
                          <PreorderStateBadge preorderState={order.preorderState} />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-on-surface-muted">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-6 space-y-3 md:hidden">
            {orders.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => setSelectedId(order.id)}
                aria-pressed={order.id === selectedId}
                className={cn(
                  "w-full rounded-md border bg-surface p-4 text-left shadow-card",
                  order.id === selectedId ? "border-primary" : "border-border",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-title text-title-md font-semibold text-on-surface">
                    {order.batchTitle || order.batch.title || "Harvest batch"}
                  </span>
                  <StatusBadge status={order.status} />
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-label-md text-on-surface-muted">
                  <OrderTypeBadge orderType={order.orderType} />
                  <PreorderStateBadge preorderState={order.preorderState} />
                  <span className="tabular-nums">
                    {order.quantityKg} kg · {formatBdt(order.totalAmount)} · {formatDate(order.createdAt)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          {selectedOrder ? (
            <Card className="mt-6">
              <CardContent className="py-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-headline text-headline-md font-semibold text-on-surface">
                    Order details
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderTypeBadge orderType={selectedOrder.orderType} />
                    <PreorderStateBadge preorderState={selectedOrder.preorderState} />
                    <StatusBadge status={selectedOrder.status} />
                    <StatusBadge status={selectedOrder.paymentStatus} />
                  </div>
                </div>
                <dl className="mt-5 grid gap-4 text-body-md sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Batch</dt>
                    <dd className="mt-1 font-semibold">
                      {selectedOrder.batch.title ?? "Harvest batch"}
                      <span className="block text-label-sm font-normal text-on-surface-muted">
                        {selectedOrder.batch.farmName} · {selectedOrder.batch.district}
                        {selectedOrder.batch.harvestDate
                          ? ` · Harvest ${formatDate(selectedOrder.batch.harvestDate)}`
                          : ""}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Quantity</dt>
                    <dd className="mt-1 tabular-nums">{selectedOrder.quantityKg} kg</dd>
                  </div>
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Pricing</dt>
                    <dd className="mt-1 tabular-nums">
                      {formatBdt(selectedOrder.pricePerKg)} / kg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Delivery charge</dt>
                    <dd className="mt-1 tabular-nums">{formatBdt(selectedOrder.deliveryCharge)}</dd>
                  </div>
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Total</dt>
                    <dd className="mt-1 font-semibold tabular-nums">{formatBdt(selectedOrder.totalAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Delivery to</dt>
                    <dd className="mt-1">
                      {selectedOrder.buyerName} · {selectedOrder.deliveryDistrict}
                      <span className="block text-label-sm text-on-surface-muted">
                        {selectedOrder.deliveryAddress} · {selectedOrder.buyerPhone}
                      </span>
                    </dd>
                  </div>
                  {selectedOrder.preorderState === "allocated" ? (
                    <div>
                      <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Payment deadline</dt>
                      <dd className="mt-1 font-semibold text-danger">
                        {formatAllocationDeadline(selectedOrder.allocationExpiresAt) ??
                          "24 hours after allocation"}
                      </dd>
                    </div>
                  ) : null}
                </dl>
                {selectedOrder.status === "pending" &&
                selectedOrder.paymentStatus === "unpaid" &&
                canPay(selectedOrder) ? (
                  <div className="mt-6">
                    <Button
                      loading={payingOrderId === selectedOrder.id}
                      disabled={payingOrderId !== null}
                      onClick={() => void handleRetryPayment(selectedOrder.id)}
                    >
                      Retry payment
                    </Button>
                    <p className="mt-2 text-label-sm text-on-surface-muted">
                      You will be redirected to the secure SSLCommerz gateway. Stock is only confirmed after server-side validation.
                    </p>
                    {selectedOrder.preorderState === "allocated" && selectedOrder.allocationExpiresAt ? (
                      <p className="mt-2 text-label-sm text-danger">
                        Pay before {formatAllocationDeadline(selectedOrder.allocationExpiresAt)} or the allocation is released to the next preorder.
                      </p>
                    ) : null}
                  </div>
                ) : selectedOrder.status === "pending" ? (
                  <p className="mt-6 rounded-xl bg-accent-tint px-4 py-3 text-body-md text-on-accent-tint">
                    {selectedOrder.preorderState === "queued"
                      ? "Your preorder is queued. Stock is allocated to the oldest preorders first; payment opens once stock is allocated."
                      : "Payment is not available for this order right now."}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-label-md tabular-nums text-on-surface-muted" aria-live="polite">
              Showing {orders.length} of {total} orders
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
