"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import {
  OperatorApiError,
  createBatch,
  getOwnBatch,
  listActiveCrops,
  updateBatch,
  uploadBatchImage,
  type OperatorBatch,
} from "@/lib/api/operator";
import type { CropSummary } from "@/lib/api/types";
import { DISTRICT_OPTIONS } from "@/lib/districts";

interface BatchFormProps {
  mode: "create" | "edit";
  batchId?: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export function BatchForm({ mode, batchId }: BatchFormProps) {
  const router = useRouter();
  const { token, refreshToken } = useAuth();

  const [crops, setCrops] = useState<CropSummary[]>([]);
  const [initialBatch, setInitialBatch] = useState<OperatorBatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [retryCount, setRetryCount] = useState(0);

  const loadFormData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setLoadError(null);
    try {
      const cropList = await listActiveCrops(token);
      setCrops(cropList);

      if (mode === "edit" && batchId) {
        const batch = await getOwnBatch(token, batchId);
        setInitialBatch(batch);
        setImageUrl(batch.image ?? "");
      }
    } catch (error) {
      setLoadError(
        error instanceof OperatorApiError ? error.message : "The batch form could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, mode, batchId]);

  useEffect(() => {
    void loadFormData();
  }, [loadFormData, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  async function handleImageChange(file: File | undefined) {
    if (!file || !token) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setSubmitError("Please choose a PNG, JPEG or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    setSubmitError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const hostedUrl = await uploadBatchImage(token, dataUrl);
      setImageUrl(hostedUrl);
    } catch (error) {
      setSubmitError(
        error instanceof OperatorApiError ? error.message : "Image upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    const formData = new FormData(event.currentTarget);
    const payload = {
      cropId: String(formData.get("cropId") ?? ""),
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim() || undefined,
      district: String(formData.get("district") ?? ""),
      harvestDate: String(formData.get("harvestDate") ?? ""),
      totalKg: Number(formData.get("totalKg")),
      pricePerKg: Number(formData.get("pricePerKg")),
      minOrderKg: Number(formData.get("minOrderKg")),
      deliveryCharge: Number(formData.get("deliveryCharge") ?? 0),
      image: imageUrl || undefined,
      listingType: String(formData.get("listingType") ?? "upcoming") as "ready" | "upcoming",
    };

    setSubmitting(true);
    setSubmitError(null);
    try {
      if (mode === "create") {
        await createBatch(token, payload);
        toast.success("Harvest batch created");
      } else if (batchId) {
        await updateBatch(token, batchId, payload);
        toast.success("Harvest batch updated");
      }
      router.push("/dashboard/operator/batches");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof OperatorApiError ? error.message : "The batch could not be saved.";
      setSubmitError(message);
      toast.error("The batch could not be saved", { description: message });
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div aria-busy="true" className="max-w-3xl space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
        <span className="sr-only">Loading batch form…</span>
      </div>
    );
  }

  if (loadError || crops.length === 0) {
    return (
      <ErrorState
        message={loadError ?? "No active crops are available yet. Ask an admin to add crops first."}
        action={
          loadError ? (
            <Button variant="outline" onClick={() => void handleRetry()}>
              Retry
            </Button>
          ) : (
            <Button href="/dashboard/operator">Back to overview</Button>
          )
        }
      />
    );
  }

  const harvestDateValue = initialBatch
    ? new Date(initialBatch.harvestDate).toISOString().slice(0, 10)
    : "";
  const listingType = initialBatch?.listingType ?? "upcoming";
  const harvestDateHint =
    listingType === "ready"
      ? "Ready batches may use today's or a past harvest date."
      : "Upcoming batches require a harvest date strictly in the future.";

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <Card>
        <CardContent className="space-y-4 py-6">
          <Field label="Crop" htmlFor="batch-crop" required>
            <Select id="batch-crop" name="cropId" required defaultValue={initialBatch?.crop.id ?? ""}>
              <option value="" disabled>
                Select a crop
              </option>
              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Batch Title" htmlFor="batch-title" required>
            <Input id="batch-title" name="title" defaultValue={initialBatch?.title ?? ""} placeholder="e.g. Rajshahi Himsagar Mango, Early Harvest" required maxLength={160} />
          </Field>

          <Field label="Harvest Description" htmlFor="batch-description">
            <Textarea id="batch-description" name="description" defaultValue={initialBatch?.description ?? ""} placeholder="Variety, orchard conditions, packing method…" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="District" htmlFor="batch-district" required>
              <Select id="batch-district" name="district" required defaultValue={initialBatch?.district ?? ""}>
                <option value="" disabled>
                  Select district
                </option>
                {DISTRICT_OPTIONS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Harvest Date" htmlFor="batch-harvest-date" required hint={harvestDateHint}>
              <Input id="batch-harvest-date" name="harvestDate" type="date" required defaultValue={harvestDateValue} />
            </Field>
          </div>

          <Field label="Availability">
            <div className="space-y-2" role="radiogroup" aria-label="Batch availability">
              <label htmlFor="batch-listing-type-ready" className="flex items-start gap-2">
                <input
                  id="batch-listing-type-ready"
                  type="radio"
                  name="listingType"
                  value="ready"
                  defaultChecked={listingType === "ready"}
                  className="mt-1"
                />
                <span>
                  <span className="font-semibold">Ready for immediate sale</span>
                  <span className="block text-body-md text-on-surface-muted">
                    Available now; the harvest date may be today or a past date.
                  </span>
                </span>
              </label>
              <label htmlFor="batch-listing-type-upcoming" className="flex items-start gap-2">
                <input
                  id="batch-listing-type-upcoming"
                  type="radio"
                  name="listingType"
                  value="upcoming"
                  defaultChecked={listingType === "upcoming"}
                  className="mt-1"
                />
                <span>
                  <span className="font-semibold">Upcoming harvest (Preorder)</span>
                  <span className="block text-body-md text-on-surface-muted">
                    Available after the harvest date; the harvest date must be in the future.
                  </span>
                </span>
              </label>
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Total Kg Available" htmlFor="batch-total" required>
              <Input id="batch-total" name="totalKg" type="number" min={1} step={1} required defaultValue={initialBatch?.totalKg ?? ""} />
            </Field>
            <Field label="Price per Kg (BDT)" htmlFor="batch-price" required>
              <Input id="batch-price" name="pricePerKg" type="number" min={1} step="any" required defaultValue={initialBatch?.pricePerKg ?? ""} />
            </Field>
            <Field label="Minimum Order (Kg)" htmlFor="batch-min" required>
              <Input id="batch-min" name="minOrderKg" type="number" min={1} step={1} required defaultValue={initialBatch?.minOrderKg ?? ""} />
            </Field>
            <Field label="Delivery Charge (BDT)" htmlFor="batch-delivery">
              <Input id="batch-delivery" name="deliveryCharge" type="number" min={0} step="any" defaultValue={initialBatch?.deliveryCharge ?? 0} />
            </Field>
          </div>

          <Field
            label="Batch Image"
            htmlFor="batch-image"
            hint="Upload a PNG, JPEG or WebP up to 5 MB. It is hosted externally and linked from the batch."
          >
            <div className="space-y-3">
              <Input
                id="batch-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                onChange={(event) => void handleImageChange(event.target.files?.[0])}
              />
              {uploading ? <p className="text-label-md text-on-surface-muted">Uploading image…</p> : null}
              {imageUrl ? (
                <div className="relative aspect-[16/9] max-w-md overflow-hidden rounded-md border border-border">
                  <Image src={imageUrl} alt="Uploaded batch preview" fill sizes="(min-width: 768px) 448px, 100vw" className="object-cover" />
                </div>
              ) : null}
              {imageUrl ? (
                <p className="break-all text-label-sm text-on-surface-muted">{imageUrl}</p>
              ) : null}
            </div>
          </Field>

          {submitError ? (
            <p role="alert" className="rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
              {submitError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" loading={submitting} disabled={uploading}>
              {mode === "create" ? "Create Harvest Batch" : "Save Changes"}
            </Button>
            <Button href="/dashboard/operator/batches" variant="outline">
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
