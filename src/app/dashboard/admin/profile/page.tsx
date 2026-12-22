import { ProfileForm } from "@/components/features/profile/profile-form";

export default function AdminProfilePage() {
  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Profile</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Admin Profile
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Your admin account details. Roles are managed through the trusted bootstrap process only.
      </p>
      <div className="mt-8">
        <ProfileForm />
      </div>
    </div>
  );
}
