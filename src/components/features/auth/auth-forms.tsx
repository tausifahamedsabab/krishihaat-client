"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { authClient, validatePasswordComplexity } from "@/lib/auth-client";
import { getDashboardPathForRole, toSessionUser } from "@/lib/auth-types";

import { DISTRICT_OPTIONS } from "@/lib/districts";

function GoogleMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-surface text-label-md font-bold text-primary"
    >
      G
    </span>
  );
}

function safeNextPath(value: string | null): string | null {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

function formErrorMessage(error: { message?: string } | null, fallback: string): string {
  return error?.message?.trim() ? error.message : fallback;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setSubmitting(true);
    setError(null);

    const { data, error: signInError } = await authClient.signIn.email({ email, password });

    if (signInError || !data?.user) {
      setError(formErrorMessage(signInError, "Sign-in failed. Please check your email and password."));
      setSubmitting(false);
      return;
    }

    const sessionUser = toSessionUser(data.user);
    const next = safeNextPath(searchParams.get("next"));
    router.push(next ?? (sessionUser ? getDashboardPathForRole(sessionUser.role) : "/dashboard/user"));
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleSubmitting(true);
    setError(null);
    const next = safeNextPath(searchParams.get("next")) ?? "/dashboard/user";
    const { error: googleError } = await authClient.signIn.social({
      provider: "google",
      // Better Auth redirects from the backend origin, so a relative callback
      // would resolve to the backend (e.g. :5000). Use the frontend origin.
      callbackURL: `${window.location.origin}${next}`,
    });
    if (googleError) {
      setError(formErrorMessage(googleError, "Google sign-in could not be started."));
      setGoogleSubmitting(false);
    }
  }

  const loginNextPath = safeNextPath(searchParams.get("next"));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Email Address" htmlFor="login-email" required>
        <Input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </Field>
      <Field label="Password" htmlFor="login-password" required>
        <Input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required />
      </Field>
      {error ? <FormAlert variant="error" title="Sign-in failed" description={error} /> : null}

      <Button type="submit" variant="primary" className="w-full" loading={submitting}>
        Sign In
      </Button>
      <Button type="button" variant="outline" className="w-full" loading={googleSubmitting} onClick={() => void handleGoogle()}>
        <GoogleMark />
        Continue with Google
      </Button>
      <p className="text-center text-body-md text-on-surface-muted">
        New to KrishiHaat?{" "}
        <Link
          href={
            loginNextPath
              ? `/register?next=${encodeURIComponent(loginNextPath)}`
              : "/register"
          }
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registerNextPath = safeNextPath(searchParams.get("next"));
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const phone = String(formData.get("phone") ?? "").trim();
    const district = String(formData.get("district") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const farmName = String(formData.get("farmName") ?? "").trim();

    const passwordError = validatePasswordComplexity(password);
    setFieldError(passwordError);
    if (passwordError) {
      return;
    }

    setSubmitting(true);
    setError(null);

    const { data, error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
      phone: phone || undefined,
      district: district || undefined,
      address: address || undefined,
      farmName: farmName || undefined,
      callbackURL: `${window.location.origin}${registerNextPath ?? "/dashboard/user"}`,
    });

    if (signUpError || !data?.user) {
      setError(formErrorMessage(signUpError, "Registration failed. Please try again."));
      setSubmitting(false);
      return;
    }

    const sessionUser = toSessionUser(data.user);
    router.push(registerNextPath ?? (sessionUser ? getDashboardPathForRole(sessionUser.role) : "/dashboard/user"));
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleSubmitting(true);
    setError(null);
    const { error: googleError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}${registerNextPath ?? "/dashboard/user"}`,
    });
    if (googleError) {
      setError(formErrorMessage(googleError, "Google sign-in could not be started."));
      setGoogleSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Full Name" htmlFor="register-name" required>
        <Input id="register-name" name="name" autoComplete="name" placeholder="Your full name" required />
      </Field>
      <Field label="Email Address" htmlFor="register-email" required>
        <Input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </Field>
      <Field label="Phone Number" htmlFor="register-phone">
        <Input id="register-phone" name="phone" type="tel" autoComplete="tel" placeholder="01XXX-XXXXXX" />
      </Field>
      <Field label="District" htmlFor="register-district" required>
        <Select id="register-district" name="district" required defaultValue="">
          <option value="" disabled>
            Select your district
          </option>
          {DISTRICT_OPTIONS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Farm / Group Name"
        htmlFor="register-farm"
        hint="Optional for buyers. Farmer groups: add your group name to apply as an operator."
      >
        <Input id="register-farm" name="farmName" placeholder="e.g. Barind Mango Growers" />
      </Field>
      <Field
        label="Password"
        htmlFor="register-password"
        required
        error={fieldError ?? undefined}
        hint="At least 6 characters with one uppercase and one lowercase letter."
      >
        <Input id="register-password" name="password" type="password" autoComplete="new-password" placeholder="Create a password" required minLength={6} />
      </Field>
      <Field label="Address" htmlFor="register-address">
        <Textarea id="register-address" name="address" placeholder="House, road, area…" />
      </Field>
      {error ? <FormAlert variant="error" title="Could not create account" description={error} /> : null}

      <Button type="submit" variant="primary" className="w-full" loading={submitting}>
        Create Account
      </Button>
      <Button type="button" variant="outline" className="w-full" loading={googleSubmitting} onClick={() => void handleGoogle()}>
        <GoogleMark />
        Continue with Google
      </Button>
      <p className="text-center text-body-md text-on-surface-muted">
        Already have an account?{" "}
        <Link
          href={
            registerNextPath
              ? `/login?next=${encodeURIComponent(registerNextPath)}`
              : "/login"
          }
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
