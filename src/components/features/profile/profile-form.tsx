"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BadgeCheck, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { BuyerApiError, getMyProfile, updateMyProfile } from "@/lib/api/buyer";
import { SELL_HARVEST_PATH, type SessionUser } from "@/lib/auth-types";
import { DISTRICT_OPTIONS } from "@/lib/districts";

/** Shared profile form for buyer, operator and admin dashboards. Role and verification are read-only. */
export function ProfileForm() {
  const { token, refreshToken, refetchSession } = useAuth();

  const [profile, setProfile] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const loadProfile = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getMyProfile(token);
      setProfile(data);
    } catch (error) {
      setLoadError(
        error instanceof BuyerApiError ? error.message : "Your profile could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile, retryCount]);

  async function handleRetry() {
    await refreshToken();
    setRetryCount((value) => value + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
      setSaveError("Name cannot be empty.");
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const updated = await updateMyProfile(token, {
        name,
        image: String(formData.get("image") ?? "").trim() || null,
        phone: String(formData.get("phone") ?? "").trim() || null,
        district: String(formData.get("district") ?? "").trim() || null,
        address: String(formData.get("address") ?? "").trim() || null,
        farmName: String(formData.get("farmName") ?? "").trim() || null,
      });
      setProfile(updated);
      setSaved(true);
      // The navbar/top bar read the session user; refresh it without logout.
      refetchSession();
      toast.success("Profile updated");
    } catch (error) {
      const message =
        error instanceof BuyerApiError ? error.message : "Profile could not be updated.";
      setSaveError(message);
      toast.error("Profile could not be updated", { description: message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-96 w-full max-w-2xl" />
        <span className="sr-only">Loading your profile…</span>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <ErrorState
        message={loadError ?? "Your profile could not be loaded."}
        action={
          <Button variant="outline" onClick={() => void handleRetry()}>
            Retry
          </Button>
        }
      />
    );
  }

  const districtOptions: readonly string[] =
    profile.district && !DISTRICT_OPTIONS.includes(profile.district as (typeof DISTRICT_OPTIONS)[number])
      ? [profile.district, ...DISTRICT_OPTIONS]
      : DISTRICT_OPTIONS;

  return (
    <Card className="max-w-2xl">
      <CardContent className="py-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="green">{profile.role}</Badge>
            {profile.isVerified ? (
              <Badge tone="green">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified
              </Badge>
            ) : (
              <Badge tone="neutral">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Not verified
              </Badge>
            )}
            <span className="text-label-md text-on-surface-muted">
              Role and verification cannot be edited here.
            </span>
          </div>

          <Field label="Full Name" htmlFor="profile-name" required>
            <Input id="profile-name" name="name" defaultValue={profile.name} autoComplete="name" required />
          </Field>

          <Field label="Email" htmlFor="profile-email">
            <Input id="profile-email" value={profile.email} disabled aria-readonly="true" />
          </Field>

          <Field label="Profile Image URL" htmlFor="profile-image" hint="Link to a hosted profile image. Uploads arrive in a later phase.">
            <Input id="profile-image" name="image" type="url" defaultValue={profile.image ?? ""} placeholder="https://…" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone Number" htmlFor="profile-phone">
              <Input id="profile-phone" name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone ?? ""} placeholder="01XXX-XXXXXX" />
            </Field>
            <Field label="District" htmlFor="profile-district">
              <Select id="profile-district" name="district" defaultValue={profile.district ?? ""}>
                <option value="">Select district</option>
                {districtOptions.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field
            label="Farm / Group Name"
            htmlFor="profile-farm"
            hint="Required to apply for operator access. A non-empty value marks your operator application for admin review."
          >
            <Input id="profile-farm" name="farmName" defaultValue={profile.farmName ?? ""} placeholder="e.g. Barind Mango Growers" />
          </Field>

          <Field label="Address" htmlFor="profile-address">
            <Textarea id="profile-address" name="address" defaultValue={profile.address ?? ""} placeholder="House, road, area…" />
          </Field>

          {profile.role !== "admin" ? (
          <div className="space-y-2 rounded-md border border-border bg-surface p-4">
            <h3 className="font-headline text-headline-sm font-semibold text-on-surface">Apply to Become an Operator</h3>
            <p className="text-body-md text-on-surface-muted">
              Add your farm/group name above to apply to become a verified operator. You will be able to create harvest batches after KrishiHaat admin approval.
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.role === "operator" && profile.isVerified ? (
                <Badge tone="green">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Approved
                </Badge>
              ) : profile.operatorRejectionReason ? (
                <Badge tone="danger">Rejected</Badge>
              ) : profile.farmName ? (
                <Badge tone="amber">Pending review</Badge>
              ) : (
                <Badge tone="neutral">Not applied</Badge>
              )}
            </div>
            {profile.role === "operator" && profile.isVerified ? (
              <Button href={SELL_HARVEST_PATH} variant="primary" size="sm">
                Go to your operator dashboard
              </Button>
            ) : null}
            {profile.operatorRejectionReason ? (
              <p className="rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
                Rejection reason: {profile.operatorRejectionReason}
              </p>
            ) : null}
          </div>
          ) : null}

          {saveError ? (
            <p role="alert" className="rounded-xl bg-danger-tint px-4 py-3 text-body-md text-on-danger-tint">
              {saveError}
            </p>
          ) : null}
          {saved ? (
            <p role="status" className="rounded-xl bg-sage px-4 py-3 text-body-md text-primary-deep">
              Profile saved successfully.
            </p>
          ) : null}

          <Button type="submit" loading={saving}>
            Save Profile
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
