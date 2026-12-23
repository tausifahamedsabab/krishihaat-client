import type { BatchCardData } from "@/components/features/batches/batch-card";
import {
  BATCH_PAGE_SIZE,
  type BatchDetail,
  type BatchQueryParams,
  type BatchSummary,
  type CropSummary,
  type PaginatedResponse,
} from "@/lib/api/types";
import { ApiRequestError, requestJson } from "@/lib/api/http";

export class ApiClientError extends ApiRequestError {
  constructor(
    status: number,
    message: string,
    options: { code?: string; retryAfterSeconds?: number; isNetworkError?: boolean } = {},
  ) {
    super(message, { status, ...options });
    this.name = "ApiClientError";
  }
}

function toClientError(error: unknown): never {
  if (error instanceof ApiRequestError) {
    throw new ApiClientError(error.status, error.message, {
      code: error.code,
      retryAfterSeconds: error.retryAfterSeconds,
      isNetworkError: error.isNetworkError,
    });
  }
  throw error;
}

function buildBatchQuery(params: BatchQueryParams): string {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set("search", params.search);
  if (params.category) searchParams.set("category", params.category);
  if (params.district) searchParams.set("district", params.district);
  if (params.status) searchParams.set("status", params.status);
  if (params.crop) searchParams.set("crop", params.crop);
  if (params.cropId) searchParams.set("cropId", params.cropId);
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.inStock) searchParams.set("inStock", "true");
  searchParams.set("page", String(params.page ?? 1));
  searchParams.set("limit", String(params.limit ?? BATCH_PAGE_SIZE));
  return searchParams.toString();
}

export async function getBatches(
  params: BatchQueryParams,
): Promise<PaginatedResponse<BatchSummary>> {
  const limit = params.limit ?? BATCH_PAGE_SIZE;
  try {
    // PDF API contract: { batches, total, page, totalPages }.
    const payload = await requestJson<{
      batches: BatchSummary[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/api/batches?${buildBatchQuery(params)}`);
    return {
      data: payload.batches,
      pagination: { page: payload.page, limit, total: payload.total, totalPages: payload.totalPages },
    };
  } catch (error) {
    toClientError(error);
  }
}

export async function getBatchById(id: string): Promise<BatchDetail> {
  try {
    const payload = await requestJson<{ data: BatchDetail }>(`/api/batches/${encodeURIComponent(id)}`);
    return payload.data;
  } catch (error) {
    toClientError(error);
  }
}

export async function getFeaturedBatches(limit = 6): Promise<BatchSummary[]> {
  // PDF home page: the 6 latest open batches that still have stock.
  const result = await getBatches({
    status: "open",
    inStock: true,
    sort: "createdAt:desc",
    page: 1,
    limit,
  });
  return result.data;
}

export async function getCrops(limit = 6): Promise<CropSummary[]> {
  try {
    const result = await requestJson<PaginatedResponse<CropSummary>>(`/api/crops?page=1&limit=${limit}`);
    return result.data;
  } catch (error) {
    toClientError(error);
  }
}

/**
 * Neutral illustrative fallback (never a misleading photo of another crop):
 * a flat woven-basket illustration stands in until a batch has its own image.
 */
const FALLBACK_BATCH_IMAGE = "/images/design/woven-basket-illustration.webp";

/**
 * Maps an API batch to the presentational BatchCard shape.
 * Batches without an API image fall back to the Stitch design imagery for
 * their category (presentation asset, not business data).
 */
export function toBatchCardData(batch: BatchSummary): BatchCardData {
  return {
    id: batch.id,
    title: batch.title,
    cropName: batch.crop.name,
    category: batch.category,
    district: batch.district,
    harvestDateLabel: formatHarvestDate(batch.harvestDate),
    farmName: batch.farmName,
    farmVerified: batch.farmVerified,
    pricePerKg: batch.pricePerKg,
    kgLeft: batch.availableKg,
    totalKg: batch.totalKg,
    imageSrc: batch.image ?? FALLBACK_BATCH_IMAGE,
    imageAlt: batch.image
      ? batch.title
      : `Illustration of a harvest basket for ${batch.crop.name} from ${batch.district}`,
    status: batch.status,
  };
}

export function formatHarvestDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "Harvest date to be announced";
  }

  const now = new Date();
  const sameYear = date.getUTCFullYear() === now.getUTCFullYear();
  return `Harvest: ${date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  })}`;
}
