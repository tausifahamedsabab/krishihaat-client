/**
 * Frontend API contract for the future crops/batches backend.
 * The backend modules for crops/batches are implemented in a later phase;
 * until then these types are the agreed contract (see docs/public-api-contract.md)
 * and pages render explicit loading/error/empty states when the API is unavailable.
 */

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CropSummary {
  id: string;
  name: string;
  category: string;
  seasonLabel?: string;
  openBatchCount?: number;
  imageUrl?: string;
}

export interface BatchSummary {
  id: string;
  title: string;
  crop: { id: string; name: string };
  category: string;
  district: string;
  harvestDate: string;
  pricePerKg: number;
  deliveryCharge: number;
  minOrderKg: number;
  totalKg: number;
  availableKg: number;
  status: string;
  listingType: "ready" | "upcoming";
  farmName: string;
  farmVerified?: boolean;
  imageUrl?: string;
  description?: string;
}

export type BatchDetail = BatchSummary;

export interface BatchQueryParams {
  q?: string;
  category?: string;
  district?: string;
  status?: string;
  crop?: string;
  cropId?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export const BATCH_PAGE_SIZE = 9;

export const BATCH_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export const BATCH_DISTRICTS = [
  "Chapainawabganj",
  "Dinajpur",
  "Naogaon",
  "Chandpur",
  "Satkhira",
  "Munshiganj",
  "Bogura",
  "Tangail",
  "Narsingdi",
] as const;

export const BATCH_SORT_OPTIONS = [
  { value: "harvestDate:asc", label: "Harvest Date: Soonest" },
  { value: "pricePerKg:asc", label: "Price: Low to High" },
  { value: "pricePerKg:desc", label: "Price: High to Low" },
] as const;
