"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, ShieldCheck, ShieldX } from "lucide-react";
import { toast } from "sonner";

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
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { AdminApiError, listAdminUsers, verifyOperator, type AdminUser } from "@/lib/api/admin";
import {
  getOperatorVerificationAction,
  isPendingOperator,
  runVerificationAction,
} from "@/lib/operator-verification";

const ROLE_OPTIONS = [
  { value: "", label: "All Users" },
  { value: "user", label: "Buyers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

const VERIFICATION_OPTIONS = [
  { value: "", label: "Any verification status" },
  { value: "pending_operator", label: "Pending operators" },
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
];

export default function AdminUsersPage() {
  const { token, refreshToken } = useAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [role, setRole] = useState("");
  const [verification, setVerification] = useState("");
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [pendingVerify, setPendingVerify] = useState<{ user: AdminUser; verified: boolean } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(handle);
  }, [query]);

  const loadUsers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminUsers(token, {
        page,
        limit: 10,
        q: debouncedQuery || undefined,
        role: role || undefined,
        verification: verification || undefined,
      });
      setUsers(result.data);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
    } catch (loadError) {
      setError(
        loadError instanceof AdminApiError ? loadError.message : "Users could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, role, verification, debouncedQuery]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  function requestVerify(user: AdminUser, verified: boolean) {
    setRejectReason("");
    setPendingVerify({ user, verified });
  }

  async function handleVerify(user: AdminUser, verified: boolean, reason?: string) {
    const accessToken = token;
    if (!accessToken || verifyingId) return;

    setActionError(null);
    setVerifyingId(user.id);
    const result = await runVerificationAction(users, user, (id) =>
      verified
        ? verifyOperator(accessToken, id, true)
        : verifyOperator(accessToken, id, false, reason),
    );

    if (result.error) {
      // The previous verification status is preserved (list state unchanged).
      const message =
        result.error instanceof AdminApiError ? result.error.message : "Operator verification failed.";
      setActionError(message);
      toast.error("Operator verification failed", { description: message });
    } else if (result.updated) {
      // Update the row immediately, then refresh to stay in sync with the server.
      setUsers(result.users);
      setSelected(result.updated);
      toast.success(verified ? "Operator verified" : "Operator verification removed");
      await loadUsers();
    }
    setVerifyingId(null);
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Users</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        User &amp; Operator Directory
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Review operator applications and manage verification. Admin roles are only granted via the trusted bootstrap script.
      </p>

      {actionError ? (
        <p role="alert" className="mt-5 rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
          {actionError}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-3 sm:items-end">
        <Field label="Search" htmlFor="admin-user-search">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted" />
            <Input
              id="admin-user-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search by name or email…"
              className="pl-10"
            />
          </div>
        </Field>
        <Field label="Role" htmlFor="admin-user-role">
          <Select
            id="admin-user-role"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Verification" htmlFor="admin-user-verification">
          <Select
            id="admin-user-verification"
            value={verification}
            onChange={(event) => {
              setVerification(event.target.value);
              setPage(1);
            }}
          >
            {VERIFICATION_OPTIONS.map((option) => (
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
            action={
              <Button variant="outline" onClick={() => void handleRetry()}>
                Retry
              </Button>
            }
          />
        </div>
      ) : loading ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <span className="sr-only">Loading users…</span>
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Search}
          title="No users match these filters"
          description="Try a different search, role or verification filter."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setRole("");
                setVerification("");
                setPage(1);
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <>
          <Card className="mt-6 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-body-md">
                <thead>
                  <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th scope="col" className="px-5 py-3">User</th>
                    <th scope="col" className="px-5 py-3">Farm / Group</th>
                    <th scope="col" className="px-5 py-3">Role</th>
                    <th scope="col" className="px-5 py-3">District</th>
                    <th scope="col" className="px-5 py-3">Joined</th>
                    <th scope="col" className="px-5 py-3">Verification</th>
                    <th scope="col" className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      onClick={() => setSelected(user)}
                      className="cursor-pointer hover:bg-sage/40"
                    >
                      <th scope="row" className="px-5 py-4 font-semibold text-on-surface">
                        {user.name}
                        <span className="block text-label-sm font-normal text-on-surface-muted">{user.email}</span>
                      </th>
                      <td className="px-5 py-4">{user.farmName ?? "—"}</td>
                      <td className="px-5 py-4 capitalize">{user.role}</td>
                      <td className="px-5 py-4 text-on-surface-muted">{user.district ?? "—"}</td>
                      <td className="px-5 py-4 text-on-surface-muted">
                        {new Date(user.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={user.isVerified ? "Verified" : "Unverified"} />
                      </td>
                      <td className="px-5 py-4">
                        {isPendingOperator(user) ? (
                          <div className="flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
                            <Button size="sm" loading={verifyingId === user.id} disabled={verifyingId !== null && verifyingId !== user.id} onClick={() => requestVerify(user, true)}>
                              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                              Verify
                            </Button>
                            <Button variant="outline" size="sm" disabled={verifyingId !== null} onClick={() => requestVerify(user, false)}>
                              <ShieldX className="h-4 w-4" aria-hidden="true" />
                              Reject
                            </Button>
                          </div>
                        ) : getOperatorVerificationAction(user) !== "none" ? (
                          <Button
                            variant={getOperatorVerificationAction(user) === "unverify" ? "ghost" : "primary"}
                            size="sm"
                            loading={verifyingId === user.id}
                            disabled={verifyingId !== null && verifyingId !== user.id}
                            onClick={(event) => {
                              event.stopPropagation();
                              requestVerify(user, getOperatorVerificationAction(user) === "verify");
                            }}
                          >
                            {getOperatorVerificationAction(user) === "unverify" ? "Unverify" : (
                              <>
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                Verify
                              </>
                            )}
                          </Button>
                        ) : (
                          <span className="text-on-surface-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-6 space-y-3 lg:hidden">
            {users.map((user) => (
              <Card key={user.id}>
                <CardContent className="space-y-2 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-title text-title-md font-semibold text-on-surface">{user.name}</h2>
                      <p className="truncate text-label-md text-on-surface-muted">{user.email}</p>
                    </div>
                    <StatusBadge status={user.isVerified ? "Verified" : "Unverified"} />
                  </div>
                  <p className="text-label-md capitalize text-on-surface-muted">
                    {user.role}
                    {user.farmName ? ` · ${user.farmName}` : ""}
                  </p>
                  {isPendingOperator(user) ? (
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" loading={verifyingId === user.id} disabled={verifyingId !== null && verifyingId !== user.id} onClick={() => requestVerify(user, true)}>
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Verify
                      </Button>
                      <Button variant="outline" size="sm" disabled={verifyingId !== null} onClick={() => requestVerify(user, false)}>
                        <ShieldX className="h-4 w-4" aria-hidden="true" /> Reject
                      </Button>
                    </div>
                  ) : getOperatorVerificationAction(user) !== "none" ? (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant={getOperatorVerificationAction(user) === "unverify" ? "ghost" : "primary"}
                        size="sm"
                        loading={verifyingId === user.id}
                        disabled={verifyingId !== null && verifyingId !== user.id}
                        onClick={() => requestVerify(user, getOperatorVerificationAction(user) === "verify")}
                      >
                        {getOperatorVerificationAction(user) === "unverify" ? "Unverify" : (
                          <>
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Verify
                          </>
                        )}
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>

          {selected ? (
            <Card className="mt-6">
              <CardContent className="py-6">
                <h2 className="font-headline text-headline-md font-semibold text-on-surface">User details</h2>
                <dl className="mt-4 grid gap-4 text-body-md sm:grid-cols-2 lg:grid-cols-3">
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Name</dt><dd className="mt-1">{selected.name}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Email</dt><dd className="mt-1 break-all">{selected.email}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Role</dt><dd className="mt-1 capitalize">{selected.role}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Phone</dt><dd className="mt-1">{selected.phone ?? "—"}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">District</dt><dd className="mt-1">{selected.district ?? "—"}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Address</dt><dd className="mt-1">{selected.address ?? "—"}</dd></div>
                  <div><dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Farm / Group</dt><dd className="mt-1">{selected.farmName ?? "—"}</dd></div>
                  <div>
                    <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Verification</dt>
                    <dd className="mt-1"><StatusBadge status={selected.isVerified ? "Verified" : "Unverified"} /></dd>
                  </div>
                  {selected.operatorRejectionReason ? (
                    <div>
                      <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">Last rejection reason</dt>
                      <dd className="mt-1">{selected.operatorRejectionReason}</dd>
                    </div>
                  ) : null}
                </dl>
              </CardContent>
            </Card>
          ) : null}

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-label-md tabular-nums text-on-surface-muted" aria-live="polite">
              Showing {users.length} of {total} users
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
        open={Boolean(pendingVerify)}
        title={
          pendingVerify?.verified
            ? `Verify “${pendingVerify?.user.name}”?`
            : pendingVerify?.user.role === "operator"
              ? `Remove verification from “${pendingVerify?.user.name}”?`
              : `Reject “${pendingVerify?.user.name}”'s operator application?`
        }
        description={
          pendingVerify?.verified
            ? "The operator will be able to publish harvest batches."
            : pendingVerify?.user.role === "operator"
              ? "The operator will lose access to batch management until verified again."
              : "The account stays a buyer. The reason is optional and is shown to the applicant."
        }
        confirmLabel={pendingVerify?.verified ? "Verify operator" : "Confirm"}
        tone={pendingVerify?.verified ? "primary" : "destructive"}
        onConfirm={() => {
          const target = pendingVerify;
          setPendingVerify(null);
          if (target) {
            void handleVerify(
              target.user,
              target.verified,
              target.verified ? undefined : rejectReason.trim() || undefined,
            );
          }
        }}
        onCancel={() => setPendingVerify(null)}
      >
        {pendingVerify && !pendingVerify.verified && pendingVerify.user.role === "user" ? (
          <Field label="Reason (optional)" htmlFor="reject-reason">
            <Textarea
              id="reject-reason"
              value={rejectReason}
              maxLength={500}
              placeholder="e.g. Farm documents could not be verified yet."
              onChange={(event) => setRejectReason(event.target.value)}
            />
          </Field>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
