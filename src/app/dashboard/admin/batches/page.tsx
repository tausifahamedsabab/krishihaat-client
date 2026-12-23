"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { formatBdt } from "@/components/features/batches/batch-card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import {
  AdminApiError,
  listAdminBatches,
  updateAdminBatchStatus,
  type AdminBatch,
} from "@/lib/api/admin";
import { BATCH_CATEGORIES } from "@/lib/api/types";
import { DISTRICT_OPTIONS } from "@/lib/districts";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "SoldOut", label: "Sold Out" },
  { value: "dispatched", label: "dispatched" },
  { value: "delivered", label: "delivered" },
  { value: "cancelled", label: "cancelled" },
];

export default function AdminBatchesPage() {
  const { token, refreshToken } = useAuth();

  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<AdminBatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(handle);
  }, [query]);

  const loadBatches = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminBatches(token, {
        page,
        limit: 10,
        q: debouncedQuery || undefined,
        category: category || undefined,
        district: district || undefined,
        status: status || undefined,
      });
      setBatches(result.data);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
    } catch (loadError) {
      setError(
        loadError instanceof AdminApiError ? loadError.message : "Batches could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, category, district, status, debouncedQuery]);

  useEffect(() => {
    void loadBatches();
  }, [loadBatches, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  const [pendingCancel, setPendingCancel] = useState<AdminBatch | null>(null);

  async function handleStatusChange(batch: AdminBatch, targetStatus: string) {
    if (!token) return;
    if (targetStatus === "cancelled") {
      setPendingCancel(batch);
      return;
    }
    await applyStatusChange(batch, targetStatus);
  }

  async function applyStatusChange(batch: AdminBatch, targetStatus: string) {
    if (!token) return;
    setActionError(null);
    try {
      const updated = await updateAdminBatchStatus(token, batch.id, targetStatus);
      toast.success(`Batch marked ${targetStatus}`);
      setSelected(updated);
      await loadBatches();
    } catch (actionFailure) {
      const message =
        actionFailure instanceof AdminApiError
          ? actionFailure.message
          : "Batch status could not be updated.";
      setActionError(message);
      toast.error("Batch status could not be updated", { description: message });
    }
  }

  function renderStatusActions(batch: AdminBatch) {
    return (
      <div className="flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
        {batch.status === "open" ? (
          <>
            <Button size="sm" variant="secondary" onClick={() => void handleStatusChange(batch, "dispatched")}>
              <Truck className="h-4 w-4" aria-hidden="true" /> Dispatch
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void handleStatusChange(batch, "cancelled")}>
              <XCircle className="h-4 w-4" aria-hidden="true" /> Cancel
            </Button>
          </>
        ) : null}
        {batch.status === "dispatched" ? (
          <Button size="sm" variant="secondary" onClick={() => void handleStatusChange(batch, "delivered")}>
            <Truck className="h-4 w-4" aria-hidden="true" /> Mark delivered
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">All Batches</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Harvest Batches
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Every operator batch on the marketplace. Stock quantities can never be edited directly here — only lifecycle status.
      </p>

      {actionError ? (
        <p role="alert" className="mt-5 rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
          {actionError}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:items-end">
        <Field label="Search" htmlFor="admin-batch-search">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted" />
            <Input
              id="admin-batch-search"
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder="Title, crop or farm…"
              className="pl-10"
            />
          </div>
        </Field>
        <Field label="Category" htmlFor="admin-batch-category">
          <Select id="admin-batch-category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {BATCH_CATEGORIES.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </Select>
        </Field>
        <Field label="District" htmlFor="admin-batch-district">
          <Select id="admin-batch-district" value={district} onChange={(event) => { setDistrict(event.target.value); setPage(1); }}>
            <option value="">All Districts</option>            {DISTRICT_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </Select>
        </Field>
        <Field label="Status" htmlFor="admin-batch-status">
          <Select id="admin-batch-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        </Field>
      </div>

      {error ? (
        <div className="mt-6">
          <ErrorState
            message={error}
            action={<Button variant="outline" onClick={() => void handleRetry()}>Retry</Button>}
          />
        </div>
      ) : loading ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <span className="sr-only">Loading batches…</span>
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Search}
          title="No batches match these filters"
          description="Try a different search, category, district or status."
        />
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-body-md">
                <thead>
                  <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th scope="col" className="px-5 py-3">Batch</th>
                    <th scope="col" className="px-5 py-3">Operator</th>
                    <th scope="col" className="px-5 py-3">Stock</th>
                    <th scope="col" className="px-5 py-3">Orders</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {batches.map((batch) => (
                    <tr key={batch.id} onClick={() => setSelected(batch)} className="cursor-pointer hover:bg-sage/40">
                      <th scope="row" className="px-5 py-4 font-semibold text-on-surface">
                        {batch.title}
                        <span className="block text-label-sm font-normal text-on-surface-muted">
                          {batch.cropName} · {batch.district} · {formatBdt(batch.pricePerKg)}/kg
                        </span>
                      </th>
                      <td className="px-5 py-4">
                        {batch.operator && "name" in batch.operator ? batch.operator.name : batch.farmName}
                      </td>
                      <td className="px-5 py-4 tabular-nums">{batch.availableKg} / {batch.totalKg} kg</td>
                      <td className="px-5 py-4 tabular-nums">
                        {batch.orderSummary.totalOrders} orders
                        <span className="block text-label-sm text-on-surface-muted">
                          {formatBdt(batch.orderSummary.paidRevenue)} paid
                        </span>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={batch.status} /></td>
                      <td className="px-5 py-4">{renderStatusActions(batch)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-6 space-y-3 lg:hidden">
            {batches.map((batch) => (
              <Card key={batch.id}>
                <CardContent className="space-y-3 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-title text-title-md font-semibold text-on-surface">{batch.title}</h2>
                    <StatusBadge status={batch.status} />
                  </div>
                  <p className="text-label-md tabular-nums text-on-surface-muted">
                    {batch.availableKg} / {batch.totalKg} kg · {batch.orderSummary.totalOrders} orders · {formatBdt(batch.orderSummary.paidRevenue)} paid
                  </p>
                  {renderStatusActions(batch)}
                </CardContent>
              </Card>
            ))}
          </div>

          {selected ? (
            <Card className="mt-6">
              <CardContent className="py-6">
                <h2 className="font-headline text-headline-md font-semibold text-on-surface">Batch details</h2>
                <dl className="mt-4 grid gap-4 text-body-md sm:grid-cols-2 lg:grid-cols-3">
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Title</dt><dd className="mt-1 font-semibold">{selected.title}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Crop</dt><dd className="mt-1">{selected.cropName} · {selected.category}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">District</dt><dd className="mt-1">{selected.district}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Price</dt><dd className="mt-1 tabular-nums">{formatBdt(selected.pricePerKg)} / kg</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Stock</dt><dd className="mt-1 tabular-nums">{selected.availableKg} of {selected.totalKg} kg available</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Orders</dt><dd className="mt-1">{selected.orderSummary.totalOrders} total · {selected.orderSummary.paidOrders} paid · {formatBdt(selected.orderSummary.paidRevenue)}</dd></div>
                </dl>
              </CardContent>
            </Card>
          ) : null}

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-label-md tabular-nums text-on-surface-muted" aria-live="polite">
              Showing {batches.length} of {total} batches
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((v) => Math.min(totalPages, v + 1))}>
                Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title={`Cancel "${pendingCancel?.title ?? "batch"}"?`}
        description="Pending orders will be cancelled and paid orders will move to refund pending."
        confirmLabel="Cancel batch"
        tone="destructive"
        onConfirm={() => {
          const batch = pendingCancel;
          setPendingCancel(null);
          if (batch) void applyStatusChange(batch, "cancelled");
        }}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
}
