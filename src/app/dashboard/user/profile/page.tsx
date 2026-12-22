"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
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
import type { SessionUser } from "@/lib/auth-types";
import { DISTRICT_OPTIONS } from "@/lib/districts";

export default function BuyerProfilePage() {
  const { token, refreshToken } = useAuth();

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
    } catch (error) {
      setSaveError(
        error instanceof BuyerApiError ? error.message : "Profile could not be updated.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="mt-6 h-96 w-full max-w-2xl" />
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

  const districtOptions: readonly string[] = profile.district &&
  !DISTRICT_OPTIONS.includes(profile.district as (typeof DISTRICT_OPTIONS)[number])
    ? [profile.district, ...DISTRICT_OPTIONS]
    : DISTRICT_OPTIONS;

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Profile</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Your Profile
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Keep your delivery details up to date. Role and verification are managed by KrishiHaat admins.
      </p>

      <Card className="mt-8 max-w-2xl">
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

            <Field label="Farm / Group Name" htmlFor="profile-farm" hint="Farmer groups: this is reviewed when you apply for operator access.">
              <Input id="profile-farm" name="farmName" defaultValue={profile.farmName ?? ""} placeholder="e.g. Barind Mango Growers" />
            </Field>

            <Field label="Address" htmlFor="profile-address">
              <Textarea id="profile-address" name="address" defaultValue={profile.address ?? ""} placeholder="House, road, area…" />
            </Field>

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
    </div>
  );
}
