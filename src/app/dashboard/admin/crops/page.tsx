"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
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
import {
  AdminApiError,
  createCrop,
  deleteCrop,
  listAdminCrops,
  setCropActive,
  updateCrop,
  type AdminCrop,
} from "@/lib/api/admin";
import { BATCH_CATEGORIES } from "@/lib/api/types";

export default function AdminCropsPage() {
  const { token, refreshToken } = useAuth();

  const [crops, setCrops] = useState<AdminCrop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminCrop | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminCrop | null>(null);
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const loadCrops = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminCrops(token, { page: 1, limit: 50 });
      setCrops(result.data);
    } catch (loadError) {
      setError(loadError instanceof AdminApiError ? loadError.message : "Crops could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadCrops();
  }, [loadCrops, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const formData = new FormData(event.currentTarget);
    const input = {
      name: String(formData.get("name") ?? "").trim(),
      category: String(formData.get("category") ?? ""),
      description: String(formData.get("description") ?? "").trim() || undefined,
      image: String(formData.get("image") ?? "").trim() || undefined,
      season: String(formData.get("season") ?? "").trim() || undefined,
    };

    setSaving(true);
    setActionError(null);
    try {
      if (editing) {
        await updateCrop(token, editing.id, input);
      } else {
        await createCrop(token, input);
      }
      toast.success(editing ? "Crop updated" : "Crop created");
      setEditing(null);
      event.currentTarget.reset();
      await loadCrops();
    } catch (submitError) {
      const message =
        submitError instanceof AdminApiError ? submitError.message : "Crop could not be saved.";
      setActionError(message);
      toast.error("Crop could not be saved", { description: message });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(crop: AdminCrop) {
    if (!token) return;
    setActionError(null);
    try {
      await setCropActive(token, crop.id, !crop.isActive);
      toast.success(crop.isActive ? "Crop deactivated" : "Crop activated");
      await loadCrops();
    } catch (toggleError) {
      const message =
        toggleError instanceof AdminApiError ? toggleError.message : "Crop status could not be updated.";
      setActionError(message);
      toast.error("Crop status could not be updated", { description: message });
    }
  }

  async function confirmDelete() {
    const crop = pendingDelete;
    setPendingDelete(null);
    if (!token || !crop) return;
    setActionError(null);
    try {
      await deleteCrop(token, crop.id);
      toast.success("Crop deleted");
      await loadCrops();
    } catch (deleteError) {
      const message =
        deleteError instanceof AdminApiError ? deleteError.message : "Crop could not be deleted.";
      setActionError(message);
      toast.error("Crop could not be deleted", { description: message });
    }
  }

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Crops</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Crop Catalog
      </h1>
      <p className="mt-2 text-body-lg text-on-surface-muted">
        Create and maintain the crops operators can publish batches for. Referenced crops are deactivated, never deleted.
      </p>

      {actionError ? (
        <p role="alert" className="mt-5 rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
          {actionError}
        </p>
      ) : null}

      <Card className="mt-8 max-w-3xl">
        <CardContent className="py-6">
          <h2 className="flex items-center gap-2 font-headline text-headline-md font-semibold text-on-surface">
            <Plus className="h-5 w-5 text-primary" aria-hidden="true" />
            {editing ? `Edit ${editing.name}` : "Add Crop"}
          </h2>
          <form key={editing?.id ?? "new"} onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Crop Name" htmlFor="crop-name" required>
                <Input id="crop-name" name="name" required defaultValue={editing?.name ?? ""} placeholder="e.g. Himsagar Mango" />
              </Field>
              <Field label="Category" htmlFor="crop-category" required>
                <Select id="crop-category" name="category" required defaultValue={editing?.category ?? ""}>
                  <option value="" disabled>
                    Select category
                  </option>
                  {BATCH_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Description" htmlFor="crop-description">
              <Textarea id="crop-description" name="description" defaultValue={editing?.description ?? ""} placeholder="Varieties, quality notes…" />
            </Field>
            <Field label="Season" htmlFor="crop-season" hint="e.g. May to July">
              <Input id="crop-season" name="season" defaultValue={editing?.season ?? ""} placeholder="May to July" maxLength={60} />
            </Field>
            <Field label="Image URL" htmlFor="crop-image" hint="Hosted image URL (ImgBB) or a site-relative /images/… path. Uploads happen on the batch form.">
              <Input id="crop-image" name="image" defaultValue={editing?.image ?? ""} placeholder="https://… or /images/design/…" />
            </Field>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={saving}>
                {editing ? "Save Changes" : "Create Crop"}
              </Button>
              {editing ? (
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8">
        {error ? (
          <ErrorState
            message={error}
            action={
              <Button variant="outline" onClick={() => void handleRetry()}>
                Retry
              </Button>
            }
          />
        ) : loading ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <span className="sr-only">Loading crops…</span>
          </div>
        ) : crops.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No crops yet"
            description="Create your first crop above so operators can publish harvest batches for it."
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-body-md">
                <thead>
                  <tr className="border-b border-border bg-cream text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                    <th scope="col" className="px-5 py-3">Crop</th>
                    <th scope="col" className="px-5 py-3">Category</th>
                    <th scope="col" className="px-5 py-3">Season</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {crops.map((crop) => (
                    <tr key={crop.id} className="hover:bg-sage/40">
                      <th scope="row" className="px-5 py-4 font-semibold text-on-surface">
                        {crop.name}
                        {crop.description ? (
                          <span className="block max-w-sm truncate text-label-sm font-normal text-on-surface-muted">
                            {crop.description}
                          </span>
                        ) : null}
                      </th>
                      <td className="px-5 py-4">{crop.category}</td>
                  <td className="px-5 py-4 text-on-surface-muted">{crop.season ?? "—"}</td>
                      <td className="px-5 py-4">
                        <Badge tone={crop.isActive ? "green" : "neutral"} dot>
                          {crop.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => setEditing(crop)}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => void handleToggleActive(crop)}>
                            {crop.isActive ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-danger hover:bg-danger-tint"
                            onClick={() => setPendingDelete(crop)}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete "${pendingDelete?.name ?? "crop"}"?`}
        description="Crops referenced by harvest batches cannot be deleted. Deactivate them instead."
        confirmLabel="Delete crop"
        tone="destructive"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
