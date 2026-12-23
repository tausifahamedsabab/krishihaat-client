import type { BatchSummary, CropSummary, PaginatedResponse } from "@/lib/api/types";
import { ApiRequestError, requestJson } from "@/lib/api/http";

export interface OperatorBatch extends BatchSummary {
  cropName?: string;
  soldKg: number;
  operatorId: string;
}

export interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  soldOutBatches: number;
  dispatchedBatches: number;
  deliveredBatches: number;
  cancelledBatches: number;
  totalOrders: number;
  pendingOrders: number;
  totalKgSold: number;
  paidRevenue: number;
  validatedRevenue: number;
  recentBatches: OperatorBatch[];
}

export interface OperatorBatchOrder {
  id: string;
  buyer: { id: string; name: string; email: string | null; phone: string | null };
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  orderType?: "normal" | "preorder";
  /** Preorder queue snapshot; null/absent on normal and legacy orders. */
  preorderState?: "queued" | "allocated" | "fulfilled" | "expired" | null;
  allocatedAt?: string | null;
  allocationExpiresAt?: string | null;
  buyerPhone?: string | null;
  deliveryAddress?: string | null;
  deliveryDistrict?: string | null;
  paymentStatus: string | null;
  paymentTranId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBatchInput {
  cropId: string;
  title: string;
  description?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  image?: string;
  /** Legacy classification; the server defaults to "upcoming". */
  listingType?: "ready" | "upcoming";
}

export class OperatorApiError extends ApiRequestError {
  constructor(message: string, status = 0, code?: string, retryAfterSeconds?: number) {
    super(message, { status, code, retryAfterSeconds });
    this.name = "OperatorApiError";
  }
}

async function operatorFetch<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  try {
    return await requestJson<T>(path, { ...init, token });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw new OperatorApiError(error.message, error.status, error.code, error.retryAfterSeconds);
    }
    throw error;
  }
}

export async function getOperatorStats(token: string): Promise<OperatorStats> {
  const payload = await operatorFetch<{ data: OperatorStats }>(token, "/api/operator/stats");
  return payload.data;
}

export async function listOwnBatches(
  token: string,
  params: { page: number; limit: number; status?: string; q?: string },
): Promise<PaginatedResponse<OperatorBatch>> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.status) searchParams.set("status", params.status);
  if (params.q) searchParams.set("q", params.q);

  const payload = await operatorFetch<PaginatedResponse<OperatorBatch>>(
    token,
    `/api/batches/mine?${searchParams.toString()}`,
  );
  return payload as PaginatedResultOf<OperatorBatch>;
}

type PaginatedResultOf<T> = PaginatedResponse<T>;

export async function getOwnBatch(token: string, id: string): Promise<OperatorBatch> {
  const payload = await operatorFetch<{ data: OperatorBatch }>(
    token,
    `/api/batches/mine/${encodeURIComponent(id)}`,
  );
  return payload.data;
}

export async function createBatch(token: string, input: CreateBatchInput): Promise<OperatorBatch> {
  const payload = await operatorFetch<{ data: OperatorBatch }>(token, "/api/batches", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateBatch(
  token: string,
  id: string,
  input: Partial<CreateBatchInput>,
): Promise<OperatorBatch> {
  const payload = await operatorFetch<{ data: OperatorBatch }>(
    token,
    `/api/batches/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return payload.data;
}

export interface StockArrivalResult {
  batch: OperatorBatch;
  allocation: { released: number; allocated: string[] };
}

/**
 * Adds incoming stock to an owned batch. The server atomically increments the
 * stock and then allocates it to the FIFO preorder queue, so the response
 * carries the server-confirmed batch and the allocation summary.
 */
export async function addBatchStock(
  token: string,
  batchId: string,
  quantityKg: number,
): Promise<StockArrivalResult> {
  const payload = await operatorFetch<{
    data: OperatorBatch;
    preorderAllocation: { released: number; allocated: string[] };
  }>(token, `/api/batches/${encodeURIComponent(batchId)}/stock-arrivals`, {
    method: "POST",
    body: JSON.stringify({ quantityKg }),
  });
  return { batch: payload.data, allocation: payload.preorderAllocation };
}

export async function deleteBatch(token: string, id: string): Promise<void> {
  await operatorFetch(token, `/api/batches/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function updateBatchStatus(
  token: string,
  id: string,
  status: string,
): Promise<OperatorBatch> {
  const payload = await operatorFetch<{ data: OperatorBatch }>(
    token,
    `/api/batches/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
  return payload.data;
}

export interface BatchOrdersResult {
  batch: OperatorBatch;
  summary: {
    totalOrders: number;
    totalQuantityKg: number;
    pendingOrders: number;
    paidOrders: number;
    paidRevenue: number;
  };
  data: OperatorBatchOrder[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export async function listBatchOrders(
  token: string,
  batchId: string,
  params: { page: number; limit: number },
): Promise<BatchOrdersResult> {
  const payload = await operatorFetch<BatchOrdersResult>(
    token,
    `/api/batches/${encodeURIComponent(batchId)}/orders?page=${params.page}&limit=${params.limit}`,
  );
  return payload as BatchOrdersResult;
}

export async function listActiveCrops(token: string): Promise<CropSummary[]> {
  const payload = await operatorFetch<PaginatedResponse<CropSummary>>(
    token,
    "/api/crops?page=1&limit=50",
  );
  return payload.data;
}

export async function uploadBatchImage(token: string, imageDataUrl: string): Promise<string> {
  const payload = await operatorFetch<{ data: { url: string } }>(token, "/api/uploads/image", {
    method: "POST",
    body: JSON.stringify({ imageDataUrl }),
  });
  return payload.data.url;
}
