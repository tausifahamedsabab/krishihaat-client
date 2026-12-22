import type { BatchCardData } from "@/components/features/batches/batch-card";
import {
  BATCH_PAGE_SIZE,
  type BatchDetail,
  type BatchQueryParams,
  type BatchSummary,
  type CropSummary,
  type PaginatedResponse,
} from "@/lib/api/types";

export class ApiClientError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...(init?.headers ?? {}) },
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(0, "Could not reach the KrishiHaat API. Please try again later.");
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: unknown; code?: unknown; retryAfterSeconds?: unknown }
      | null;
    const serverMessage = typeof payload?.message === "string" ? payload.message.trim() : "";

    if (response.status === 404) {
      throw new ApiClientError(404, serverMessage || "The requested harvest batch was not found.");
    }
    if (response.status === 503) {
      throw new ApiClientError(503, serverMessage || "KrishiHaat is temporarily unavailable. Please try again later.");
    }
    if (response.status === 429) {
      throw new ApiClientError(429, serverMessage || "Too many requests. Please wait a moment and try again.");
    }
    if (response.status === 504) {
      throw new ApiClientError(504, serverMessage || "The server took too long to respond. Please try again.");
    }
    throw new ApiClientError(
      response.status,
      serverMessage || "The harvest data could not be loaded right now. Please try again later.",
    );
  }

  return (await response.json()) as T;
}

function buildBatchQuery(params: BatchQueryParams): string {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set("q", params.q);
  if (params.category) searchParams.set("category", params.category);
  if (params.district) searchParams.set("district", params.district);
  if (params.status) searchParams.set("status", params.status);
  if (params.crop) searchParams.set("crop", params.crop);
  if (params.cropId) searchParams.set("cropId", params.cropId);
  if (params.sort) searchParams.set("sort", params.sort);
  searchParams.set("page", String(params.page ?? 1));
  searchParams.set("limit", String(params.limit ?? BATCH_PAGE_SIZE));
  return searchParams.toString();
}

export async function getBatches(
  params: BatchQueryParams,
): Promise<PaginatedResponse<BatchSummary>> {
  return apiFetch<PaginatedResponse<BatchSummary>>(`/api/batches?${buildBatchQuery(params)}`);
}

export async function getBatchById(id: string): Promise<BatchDetail> {
  const payload = await apiFetch<{ data: BatchDetail }>(
    `/api/batches/${encodeURIComponent(id)}`,
  );
  return payload.data;
}

export async function getFeaturedBatches(limit = 6): Promise<BatchSummary[]> {
  const result = await getBatches({ status: "Open", sort: "harvestDate:asc", page: 1, limit });
  return result.data;
}

export async function getCrops(limit = 6): Promise<CropSummary[]> {
  const result = await apiFetch<PaginatedResponse<CropSummary>>(
    `/api/crops?page=1&limit=${limit}`,
  );
  return result.data;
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
    imageSrc: batch.imageUrl ?? FALLBACK_BATCH_IMAGE,
    imageAlt: batch.imageUrl
      ? batch.title
      : `Illustration of a harvest basket for ${batch.crop.name} from ${batch.district}`,
    status: batch.status,
  };
}

export function formatHarvestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}
