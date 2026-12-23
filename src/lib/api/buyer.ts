import type { SessionUser } from "@/lib/auth-types";
import { ApiRequestError, requestJson } from "@/lib/api/http";
import type { InitiatePaymentResult } from "@/lib/api/payments";

export interface BuyerOrderBatch {
  id: string;
  title?: string;
  cropName?: string;
  district?: string;
  harvestDate?: string;
  image?: string | null;
  farmName?: string;
  status?: string;
}

export interface BuyerOrder {
  id: string;
  userId: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string | null;
  harvestDate: string | null;
  operatorEmail: string | null;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  batch: BuyerOrderBatch;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string | null;
  orderType?: "normal" | "preorder";
  /** Preorder queue lifecycle; null/absent on normal and legacy orders. */
  preorderState?: "queued" | "allocated" | "fulfilled" | "expired" | null;
  allocatedAt?: string | null;
  allocationExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerPayment {
  id: string;
  orderId: string;
  batchId: string;
  orderStatus: string | null;
  orderQuantityKg: number | null;
  amount: number;
  currency: string;
  tranId: string | null;
  valId: string | null;
  cardType: string | null;
  buyerEmail: string | null;
  operatorEmail: string | null;
  cropName: string | null;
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
  totalKgPurchased: number;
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

export class BuyerApiError extends ApiRequestError {
  constructor(message: string, status = 0, code?: string, retryAfterSeconds?: number) {
    super(message, { status, code, retryAfterSeconds });
    this.name = "BuyerApiError";
  }
}

async function buyerFetch<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  try {
    return await requestJson<T>(path, { ...init, token });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw new BuyerApiError(error.message, error.status, error.code, error.retryAfterSeconds);
    }
    throw error;
  }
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
    `/api/orders/my?${searchParams.toString()}`,
  );
  return payload as PaginatedResult<BuyerOrder>;
}

export interface CreateOrderResult {
  order: BuyerOrder;
  /** Gateway session started with the order; null for a queued preorder. */
  payment: InitiatePaymentResult | null;
}

export async function createBuyerOrder(token: string, input: CreateOrderInput): Promise<CreateOrderResult> {
  const payload = await buyerFetch<{ data: BuyerOrder; payment?: InitiatePaymentResult | null }>(
    token,
    "/api/orders",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return { order: payload.data, payment: payload.payment ?? null };
}

export async function getBuyerOrderById(token: string, id: string): Promise<BuyerOrder> {
  const payload = await buyerFetch<{ data: BuyerOrder }>(token, `/api/orders/${encodeURIComponent(id)}`);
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
    `/api/payments/my?${searchParams.toString()}`,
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
