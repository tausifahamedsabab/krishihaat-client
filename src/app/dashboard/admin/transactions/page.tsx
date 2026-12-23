"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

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
import { AdminApiError, listAdminPayments, type AdminPayment } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "VALID", label: "VALID" },
  { value: "initiated", label: "Initiated" },
  { value: "FAILED", label: "FAILED" },
  { value: "CANCELLED", label: "CANCELLED" },
];

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminTransactionsPage() {
  const { token, refreshToken } = useAuth();

  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState<AdminPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(handle);
  }, [query]);

  const loadPayments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminPayments(token, {
        page,
        limit: 10,
        q: debouncedQuery || undefined,
        status: status || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo ? `${dateTo}T23:59:59.999Z` : undefined,
      });
      setPayments(result.data);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
    } catch (loadError) {
      setError(
        loadError instanceof AdminApiError ? loadError.message : "Transactions could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, status, debouncedQuery, dateFrom, dateTo]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Transactions</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Payment Records
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Every payment record on the marketplace. Statuses come from server-side validation only — nothing here can be marked paid manually.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:items-end">
        <Field label="Search" htmlFor="admin-tx-search">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted" />
            <Input
              id="admin-tx-search"
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder="Transaction ID or order ID…"
              className="pl-10"
            />
          </div>
        </Field>
        <Field label="Status" htmlFor="admin-tx-status">
          <Select id="admin-tx-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Date from" htmlFor="admin-tx-from">
          <Input id="admin-tx-from" type="date" value={dateFrom} onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} />
        </Field>
        <Field label="Date to" htmlFor="admin-tx-to">
          <Input id="admin-tx-to" type="date" value={dateTo} onChange={(event) => { setDateTo(event.target.value); setPage(1); }} />
        </Field>
      </div>

      {error ? (
        <div className="mt-6">
          <ErrorState message={error} action={<Button variant="outline" onClick={() => void handleRetry()}>Retry</Button>} />
        </div>
      ) : loading ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <span className="sr-only">Loading transactions…</span>
        </div>
      ) : payments.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Search}
          title="No transactions match these filters"
          description="Try a different transaction ID, status or date range."
        />
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-left text-body-md">
                <thead>
                  <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th scope="col" className="px-5 py-3">Transaction ID</th>
                    <th scope="col" className="px-5 py-3">Buyer</th>
                    <th scope="col" className="px-5 py-3">Operator / Crop</th>
                    <th scope="col" className="px-5 py-3">Amount</th>
                    <th scope="col" className="px-5 py-3">Method</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payments.map((payment) => (
                    <tr
                      key={payment.id}
                      onClick={() => setSelected(payment)}
                      className={cn("cursor-pointer hover:bg-sage/40", payment.id === selected?.id && "bg-sage/50")}
                    >
                      <th scope="row" className="max-w-48 truncate px-5 py-4 font-mono text-label-md font-semibold text-on-surface">
                        {payment.tranId ?? "—"}
                      </th>
                      <td className="px-5 py-4">
                        {"name" in payment.user ? payment.user.name : "—"}
                        <span className="block text-label-sm text-on-surface-muted">
                          {"email" in payment.user ? payment.user.email : ""}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-on-surface-muted">
                        {payment.operatorEmail ?? "—"}
                        <span className="block text-label-sm">{payment.cropName ?? ""}</span>
                      </td>
                      <td className="px-5 py-4 font-semibold tabular-nums">{formatBdt(payment.amount)} {payment.currency}</td>
                      <td className="px-5 py-4 text-on-surface-muted">{payment.cardType ?? "—"}</td>
                      <td className="px-5 py-4"><StatusBadge status={payment.status} /></td>
                      <td className="px-5 py-4 text-on-surface-muted">{formatDateTime(payment.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-6 space-y-3 lg:hidden">
            {payments.map((payment) => (
              <button
                key={payment.id}
                type="button"
                onClick={() => setSelected(payment)}
                className={cn(
                  "w-full rounded-md border bg-surface p-4 text-left shadow-card",
                  payment.id === selected?.id ? "border-primary" : "border-border",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-semibold tabular-nums text-on-surface">{formatBdt(payment.amount)} {payment.currency}</span>
                  <StatusBadge status={payment.status} />
                </span>
                <span className="mt-1 block truncate font-mono text-label-md text-on-surface-muted">
                  {payment.tranId ?? "No transaction ID yet"}
                </span>
                <span className="text-label-sm text-on-surface-muted">{formatDateTime(payment.createdAt)}</span>
              </button>
            ))}
          </div>

          {selected ? (
            <Card className="mt-6">
              <CardContent className="py-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-headline text-headline-md font-semibold text-on-surface">Transaction details</h2>
                  <StatusBadge status={selected.status} />
                </div>
                <dl className="mt-5 grid gap-4 text-body-md sm:grid-cols-2 lg:grid-cols-3">
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Transaction ID</dt><dd className="mt-1 break-all font-mono text-label-md">{selected.tranId ?? "—"}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Order reference</dt><dd className="mt-1 break-all font-mono text-label-md">…{selected.orderId.slice(-8)}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Amount</dt><dd className="mt-1 font-semibold tabular-nums">{formatBdt(selected.amount)} {selected.currency}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Buyer</dt><dd className="mt-1">{"name" in selected.user ? `${selected.user.name} (${selected.user.email})` : "—"}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Order status</dt><dd className="mt-1">{selected.orderStatus ? <StatusBadge status={selected.orderStatus} /> : "—"}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Validated at</dt><dd className="mt-1">{selected.validatedAt ? formatDateTime(selected.validatedAt) : "—"}</dd></div>
                </dl>
              </CardContent>
            </Card>
          ) : null}

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-label-md tabular-nums text-on-surface-muted" aria-live="polite">
              Showing {payments.length} of {total} transactions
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
    </div>
  );
}
