import type { BatchSummary, CropSummary, PaginatedResponse } from "@/lib/api/types";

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
  paidRevenue: number;
  validatedRevenue: number;
  recentBatches: OperatorBatch[];
}

export interface OperatorBatchOrder {
  id: string;
  buyer: { id: string; name: string; email: string | null; phone: string | null };
  quantityKg: number;
  unitPricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string | null;
  paymentTranId: string | null;
  delivery: { fullName: string; phone: string; district: string; address: string };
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
  imageUrl?: string;
}

export class OperatorApiError extends Error {}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

async function operatorFetch<T>(token: string, path: string, init?: RequestInit): Promise<T> {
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
    throw new OperatorApiError("Could not reach the KrishiHaat API. Please try again later.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: T }
    | null;

  if (!response.ok || !payload?.success) {
    throw new OperatorApiError(payload?.message ?? "Request failed. Please try again later.");
  }

  return payload as unknown as T;
}

export async function getOperatorStats(token: string): Promise<OperatorStats> {
  const payload = await operatorFetch<{ data: OperatorStats }>(token, "/api/batches/stats");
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
    "/api/crops?page=1&limit=100",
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
