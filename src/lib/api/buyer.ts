import type { SessionUser } from "@/lib/auth-types";

export interface BuyerOrderBatch {
  id: string;
  title?: string;
  cropName?: string;
  district?: string;
  harvestDate?: string;
  imageUrl?: string | null;
  farmName?: string;
  status?: string;
}

export interface BuyerOrder {
  id: string;
  userId: string;
  batch: BuyerOrderBatch;
  quantityKg: number;
  unitPricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  delivery: {
    fullName: string;
    phone: string;
    district: string;
    address: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface BuyerPayment {
  id: string;
  orderId: string;
  orderStatus: string | null;
  orderQuantityKg: number | null;
  amount: number;
  currency: string;
  tranId: string | null;
  gatewayValidationId: string | null;
  status: string;
  validatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerStats {
  totalOrders: number;
  activeOrders: number;
  pendingOrders: number;
  paidOrders: number;
  cancelledOrders: number;
  refundPendingOrders: number;
  totalPaidAmount: number;
  recentOrders: BuyerOrder[];
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface CreateOrderInput {
  batchId: string;
  quantityKg: number;
  delivery: {
    fullName: string;
    phone: string;
    district: string;
    address: string;
  };
}

export interface ProfileUpdateInput {
  name?: string;
  image?: string | null;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
}

class BuyerApiError extends Error {}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

async function buyerFetch<T>(token: string, path: string, init?: RequestInit): Promise<T> {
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
    throw new BuyerApiError("Could not reach the KrishiHaat API. Please try again later.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: T; pagination?: PaginatedResult<T>["pagination"] }
    | null;

  if (!response.ok || !payload?.success) {
    throw new BuyerApiError(payload?.message ?? "Request failed. Please try again later.");
  }

  return payload as unknown as T;
}

interface ListResponse<T> {
  data: T[];
  pagination: PaginatedResult<T>["pagination"];
}

export async function getBuyerStats(token: string): Promise<BuyerStats> {
  const payload = await buyerFetch<{ data: BuyerStats }>(token, "/api/users/me/stats");
  return payload.data;
}

export async function listBuyerOrders(
  token: string,
  params: { page: number; limit: number; status?: string },
): Promise<PaginatedResult<BuyerOrder>> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.status) searchParams.set("status", params.status);

  const payload = await buyerFetch<ListResponse<BuyerOrder>>(
    token,
    `/api/orders?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<BuyerOrder>;
}

export async function createBuyerOrder(token: string, input: CreateOrderInput): Promise<BuyerOrder> {
  const payload = await buyerFetch<{ data: BuyerOrder }>(token, "/api/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function listBuyerPayments(
  token: string,
  params: { page: number; limit: number; status?: string },
): Promise<PaginatedResult<BuyerPayment>> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.status) searchParams.set("status", params.status);

  const payload = await buyerFetch<ListResponse<BuyerPayment>>(
    token,
    `/api/payments?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<BuyerPayment>;
}

export async function getMyProfile(token: string): Promise<SessionUser> {
  const payload = await buyerFetch<{ data: SessionUser }>(token, "/api/users/me");
  return payload.data;
}

export async function updateMyProfile(token: string, updates: ProfileUpdateInput): Promise<SessionUser> {
  const payload = await buyerFetch<{ data: SessionUser }>(token, "/api/users/me", {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
  return payload.data;
}

export { BuyerApiError };
