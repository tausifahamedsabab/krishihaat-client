"use client";

import { AuthGuard } from "@/components/dashboard/auth-guard";
import { ProfileForm } from "@/components/features/profile/profile-form";

/** Shared profile route for every logged-in role (PDF: /dashboard/profile). */
export default function SharedProfilePage() {
  return (
    <AuthGuard requiredRole="any">
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Profile</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        My Profile
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Update your details. Email and role are managed by KrishiHaat and cannot be edited here.
      </p>
      <div className="mt-8">
        <ProfileForm />
      </div>
    </AuthGuard>
  );
}
