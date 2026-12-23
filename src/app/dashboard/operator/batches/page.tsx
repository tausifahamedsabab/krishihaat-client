"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  PackageOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";

import { formatBdt } from "@/components/features/batches/batch-card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import {
  OperatorApiError,
  deleteBatch,
  listOwnBatches,
  updateBatchStatus,
  type OperatorBatch,
} from "@/lib/api/operator";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

type PendingAction =
  | { type: "delete"; batch: OperatorBatch }
  | { type: "status"; batch: OperatorBatch; targetStatus: string }
  | null;

export default function OperatorBatchesPage() {
  const { token, refreshToken } = useAuth();

  const [batches, setBatches] = useState<OperatorBatch[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [acting, setActing] = useState(false);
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
      const result = await listOwnBatches(token, {
        page,
        limit: 10,
        status: status || undefined,
        q: debouncedQuery || undefined,
      });
      setBatches(result.data);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
    } catch (loadError) {
      setError(
        loadError instanceof OperatorApiError
          ? loadError.message
          : "Your batches could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, status, debouncedQuery]);

  useEffect(() => {
    void loadBatches();
  }, [loadBatches, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  async function confirmAction() {
    if (!token || !pendingAction) return;
    setActing(true);
    setActionError(null);
    try {
      if (pendingAction.type === "delete") {
        await deleteBatch(token, pendingAction.batch.id);
        toast.success("Batch deleted");
      } else {
        await updateBatchStatus(token, pendingAction.batch.id, pendingAction.targetStatus);
        toast.success(`Batch marked ${pendingAction.targetStatus}`);
      }
      setPendingAction(null);
      await loadBatches();
    } catch (actionFailure) {
      const message =
        actionFailure instanceof OperatorApiError
          ? actionFailure.message
          : "The action could not be completed.";
      setActionError(message);
      toast.error("The action could not be completed", { description: message });
      setPendingAction(null);
    } finally {
      setActing(false);
    }
  }

  function renderActions(batch: OperatorBatch) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button href={`/dashboard/operator/batches/${batch.id}/orders`} variant="outline" size="sm">
          <Eye className="h-4 w-4" aria-hidden="true" />
          Orders
        </Button>
        {batch.status === "open" ? (
          <>
            <Button href={`/dashboard/operator/batches/${batch.id}/edit`} variant="outline" size="sm">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPendingAction({ type: "status", batch, targetStatus: "dispatched" })}
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              Dispatch
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingAction({ type: "status", batch, targetStatus: "cancelled" })}
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Cancel
            </Button>
          </>
        ) : null}
        {batch.status === "dispatched" ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPendingAction({ type: "status", batch, targetStatus: "delivered" })}
          >
            <Truck className="h-4 w-4" aria-hidden="true" />
            Mark delivered
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          className="text-danger hover:bg-danger-tint"
          onClick={() => setPendingAction({ type: "delete", batch })}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">My Batches</p>
          <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
            Harvest Batches
          </h1>
          <p className="mt-2 text-body-lg text-on-surface-muted">
            Manage your batches from Open through Dispatched to Delivered.
          </p>
        </div>
        <Button href="/dashboard/operator/batches/new">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Batch
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_220px] sm:items-end">
        <Field label="Search" htmlFor="operator-batch-search">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
            />
            <Input
              id="operator-batch-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search your batches…"
              className="pl-10"
            />
          </div>
        </Field>
        <Field label="Status" htmlFor="operator-batch-status">
          <Select
            id="operator-batch-status"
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

      {actionError ? (
        <p role="alert" className="mt-5 rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
          {actionError}
        </p>
      ) : null}

      {error ? (
        <div className="mt-6">
          <ErrorState
            message={error}
            action={
              <Button variant="outline" onClick={() => void handleRetry()}>
                Retry
              </Button>
            }
          />
        </div>
      ) : loading ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <span className="sr-only">Loading your batches…</span>
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={PackageOpen}
          title="No batches found"
          description={
            status || debouncedQuery
              ? "No batches match these filters. Try another search or status."
              : "You have not created a harvest batch yet. Publish your first batch to start receiving pre-orders."
          }
          action={<Button href="/dashboard/operator/batches/new">Add Harvest Batch</Button>}
        />
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-body-md">
                <thead>
                  <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th scope="col" className="px-5 py-3">Batch</th>
                    <th scope="col" className="px-5 py-3">Harvest</th>
                    <th scope="col" className="px-5 py-3">Price</th>
                    <th scope="col" className="px-5 py-3">Available</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {batches.map((batch) => (
                    <tr key={batch.id} className="hover:bg-sage/40">
                      <th scope="row" className="px-5 py-4 font-semibold text-on-surface">
                        <span className="flex items-center gap-3">
                          {batch.image ? (
                            <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border">
                              <Image src={batch.image} alt="" fill sizes="40px" className="object-cover" />
                            </span>
                          ) : null}
                          <span className="min-w-0">
                            <Link href={`/dashboard/operator/batches/${batch.id}/orders`} className="hover:text-primary">
                              {batch.title}
                            </Link>
                            <span className="block text-label-sm font-normal text-on-surface-muted">
                              {batch.cropName} · {batch.district}
                            </span>
                          </span>
                        </span>
                      </th>
                      <td className="px-5 py-4 text-on-surface-muted">
                        {new Date(batch.harvestDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-4 tabular-nums">{formatBdt(batch.pricePerKg)} / kg</td>
                      <td className="px-5 py-4 tabular-nums">
                        <span className="font-semibold text-on-surface">{batch.totalKg - batch.availableKg}</span> / {batch.totalKg} kg
                        <span className="block text-label-sm text-on-surface-muted">{batch.availableKg} kg available</span>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={batch.status} /></td>
                      <td className="px-5 py-4">{renderActions(batch)}</td>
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
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md font-semibold text-on-surface">{batch.title}</h2>
                      <p className="text-label-md tabular-nums text-on-surface-muted">
                        {batch.availableKg} / {batch.totalKg} kg · {formatBdt(batch.pricePerKg)} / kg
                      </p>
                    </div>
                    <StatusBadge status={batch.status} />
                  </div>
                  {renderActions(batch)}
                </CardContent>
              </Card>
            ))}
          </div>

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

      {pendingAction ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="confirm-action-title">
          <div aria-hidden="true" className="absolute inset-0 bg-primary-deep/50" onClick={() => setPendingAction(null)} />
          <Card className="relative w-full max-w-md">
            <CardContent className="py-6">
              <h2 id="confirm-action-title" className="font-headline text-headline-md font-semibold text-on-surface">
                {pendingAction.type === "delete" ? "Delete this batch?" : `Move batch to ${pendingAction.targetStatus}?`}
              </h2>
              <p className="mt-2 text-body-md text-on-surface-muted">
                {pendingAction.type === "delete"
                  ? `“${pendingAction.batch.title}” will be permanently deleted. This cannot be undone.`
                  : pendingAction.targetStatus === "cancelled"
                    ? `Cancelling “${pendingAction.batch.title}” will cancel its pending orders. Paid orders will move to refund pending.`
                    : `“${pendingAction.batch.title}” will move to ${pendingAction.targetStatus}.`}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  variant={pendingAction.type === "delete" || pendingAction.targetStatus === "cancelled" ? "destructive" : "primary"}
                  loading={acting}
                  onClick={() => void confirmAction()}
                >
                  Confirm
                </Button>
                <Button variant="outline" disabled={acting} onClick={() => setPendingAction(null)}>
                  Keep batch
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
