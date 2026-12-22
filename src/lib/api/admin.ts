import type { OperatorBatch } from "@/lib/api/operator";
import type { BuyerOrder, BuyerPayment, PaginatedResult } from "@/lib/api/buyer";
import type { CropSummary } from "@/lib/api/types";
import type { SessionUser } from "@/lib/auth-types";

export interface AdminUser extends SessionUser {
  emailVerified: boolean;
  operatorRejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBatch extends OperatorBatch {
  operator?: { id: string; name: string; email: string; farmName: string | null; role: string; isVerified: boolean };
  orderSummary: { totalOrders: number; pendingOrders: number; paidOrders: number; paidRevenue: number };
}

export interface AdminPayment extends BuyerPayment {
  user: { id: string; name: string; email: string; role: string } | { id: string };
}

export interface AdminCrop extends CropSummary {
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TrendPoint {
  date: string;
  count: number;
  revenue: number;
}

export interface AdminStats {
  users: {
    total: number;
    buyers: number;
    operators: number;
    verifiedOperators: number;
    pendingOperators: number;
    admins: number;
  };
  crops: { active: number };
  batches: {
    total: number;
    open: number;
    soldOut: number;
    dispatched: number;
    delivered: number;
    cancelled: number;
  };
  orders: { total: number; paid: number };
  revenue: { validatedRevenue: number; validatedCount: number; paidOrdersRevenue: number };
  trends: { ordersByDay: TrendPoint[]; revenueByDay: TrendPoint[] };
  recentActivity: {
    orders: BuyerOrder[];
    payments: BuyerPayment[];
    users: AdminUser[];
  };
}

export class AdminApiError extends Error {}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

async function adminFetch<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new AdminApiError("Could not reach the KrishiHaat API. Please try again later.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: T }
    | null;

  if (!response.ok || !payload?.success) {
    throw new AdminApiError(payload?.message ?? "Request failed. Please try again later.");
  }

  return payload as unknown as T;
}

export async function getAdminStats(token: string): Promise<AdminStats> {
  const payload = await adminFetch<{ data: AdminStats }>(token, "/api/admin/stats");
  return payload.data;
}

export async function listAdminUsers(
  token: string,
  params: { page: number; limit: number; q?: string; role?: string; verification?: string },
): Promise<PaginatedResult<AdminUser>> {
  const searchParams = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.q) searchParams.set("q", params.q);
  if (params.role) searchParams.set("role", params.role);
  if (params.verification) searchParams.set("verification", params.verification);

  const payload = await adminFetch<PaginatedResult<AdminUser>>(
    token,
    `/api/users/admin/list?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<AdminUser>;
}

export async function verifyOperator(
  token: string,
  userId: string,
  verified: boolean,
  reason?: string,
): Promise<AdminUser> {
  const payload = await adminFetch<{ data: AdminUser }>(
    token,
    `/api/users/admin/${encodeURIComponent(userId)}/verify-operator`,
    { method: "PATCH", body: JSON.stringify({ verified, reason }) },
  );
  return payload.data;
}

export async function listAdminCrops(
  token: string,
  params: { page: number; limit: number; q?: string; isActive?: boolean },
): Promise<PaginatedResult<AdminCrop>> {
  const searchParams = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.q) searchParams.set("q", params.q);
  if (params.isActive !== undefined) searchParams.set("isActive", String(params.isActive));

  const payload = await adminFetch<PaginatedResult<AdminCrop>>(
    token,
    `/api/crops/manage?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<AdminCrop>;
}

export interface CropInput {
  name: string;
  category: string;
  description?: string;
  imageUrl?: string;
}

export async function createCrop(token: string, input: CropInput): Promise<AdminCrop> {
  const payload = await adminFetch<{ data: AdminCrop }>(token, "/api/crops", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateCrop(token: string, id: string, input: Partial<CropInput>): Promise<AdminCrop> {
  const payload = await adminFetch<{ data: AdminCrop }>(
    token,
    `/api/crops/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return payload.data;
}

export async function setCropActive(token: string, id: string, isActive: boolean): Promise<AdminCrop> {
  const payload = await adminFetch<{ data: AdminCrop }>(
    token,
    `/api/crops/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ isActive }) },
  );
  return payload.data;
}

export async function deleteCrop(token: string, id: string): Promise<void> {
  await adminFetch(token, `/api/crops/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function listAdminBatches(
  token: string,
  params: { page: number; limit: number; q?: string; category?: string; district?: string; status?: string },
): Promise<PaginatedResult<AdminBatch>> {
  const searchParams = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.q) searchParams.set("q", params.q);
  if (params.category) searchParams.set("category", params.category);
  if (params.district) searchParams.set("district", params.district);
  if (params.status) searchParams.set("status", params.status);

  const payload = await adminFetch<PaginatedResult<AdminBatch>>(
    token,
    `/api/batches/admin/list?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<AdminBatch>;
}

export async function updateAdminBatchStatus(
  token: string,
  id: string,
  status: string,
): Promise<AdminBatch> {
  const payload = await adminFetch<{ data: AdminBatch }>(
    token,
    `/api/batches/admin/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
  return payload.data;
}

export async function listAdminPayments(
  token: string,
  params: { page: number; limit: number; q?: string; status?: string; dateFrom?: string; dateTo?: string },
): Promise<PaginatedResult<AdminPayment>> {
  const searchParams = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.q) searchParams.set("q", params.q);
  if (params.status) searchParams.set("status", params.status);
  if (params.dateFrom) searchParams.set("dateFrom", params.dateFrom);
  if (params.dateTo) searchParams.set("dateTo", params.dateTo);

  const payload = await adminFetch<PaginatedResult<AdminPayment>>(
    token,
    `/api/payments/admin/list?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<AdminPayment>;
}
