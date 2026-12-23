"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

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
      const message = formErrorMessage(signInError, "Sign-in failed. Please check your email and password.");
      setError(message);
      toast.error("Sign-in failed", { description: message });
      setSubmitting(false);
      return;
    }

    const sessionUser = toSessionUser(data.user);
    toast.success("Signed in");
    const next = safeNextPath(searchParams.get("next"));
    router.push(next ?? (sessionUser ? getDashboardPathForRole(sessionUser.role) : "/dashboard/user"));
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleSubmitting(true);
    setError(null);
    const next = safeNextPath(searchParams.get("next")) ?? "/dashboard/user";
    try {
      const { error: googleError } = await authClient.signIn.social({
        provider: "google",
        // Better Auth redirects from the backend origin, so a relative callback
        // would resolve to the backend (e.g. :5000). Use the frontend origin.
        callbackURL: `${window.location.origin}${next}`,
      });
      if (googleError) {
        const message = formErrorMessage(googleError, "Google sign-in could not be started.");
        setError(message);
        toast.error("Google sign-in failed", { description: message });
      }
    } catch (googleFailure) {
      // A thrown transport error must not escape as an unhandled rejection
      // (secondary exception + stuck spinner); surface it like other failures.
      const message =
        googleFailure instanceof Error && googleFailure.message.trim()
          ? googleFailure.message
          : "Google sign-in could not be started.";
      setError(message);
      toast.error("Google sign-in failed", { description: message });
    } finally {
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
  const [farmError, setFarmError] = useState<string | null>(null);
  const [accountType, setAccountType] = useState<"user" | "operator">("user");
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
    const farmNameError =
      accountType === "operator" && !farmName ? "Farm / Group Name is required for operators." : null;
    setFarmError(farmNameError);
    if (passwordError || farmNameError) {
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
      // The server maps this to a role (never 'admin') and does not store it.
      accountType,
      callbackURL: `${window.location.origin}${registerNextPath ?? "/dashboard/user"}`,
    });

    if (signUpError || !data?.user) {
      const message = formErrorMessage(signUpError, "Registration failed. Please try again.");
      setError(message);
      toast.error("Could not create account", { description: message });
      setSubmitting(false);
      return;
    }

    const sessionUser = toSessionUser(data.user);
    toast.success("Account created", {
      description:
        sessionUser?.role === "operator"
          ? "Your operator account is waiting for admin verification."
          : "Welcome to KrishiHaat!",
    });
    router.push(registerNextPath ?? (sessionUser ? getDashboardPathForRole(sessionUser.role) : "/dashboard/user"));
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleSubmitting(true);
    setError(null);
    try {
      const { error: googleError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${registerNextPath ?? "/dashboard/user"}`,
      });
      if (googleError) {
        const message = formErrorMessage(googleError, "Google sign-in could not be started.");
        setError(message);
        toast.error("Google sign-in failed", { description: message });
      }
    } catch (googleFailure) {
      // See LoginForm: never let a thrown transport error escape unhandled.
      const message =
        googleFailure instanceof Error && googleFailure.message.trim()
          ? googleFailure.message
          : "Google sign-in could not be started.";
      setError(message);
      toast.error("Google sign-in failed", { description: message });
    } finally {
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
      <Field label="Account Type" required>
        <div role="radiogroup" aria-label="Account type" className="grid gap-2 sm:grid-cols-2">
          <label
            htmlFor="register-account-user"
            className={`flex cursor-pointer items-start gap-2 rounded-md border p-3 transition-colors ${
              accountType === "user" ? "border-primary bg-sage/40" : "border-border bg-surface"
            }`}
          >
            <input
              id="register-account-user"
              type="radio"
              name="accountType"
              value="user"
              checked={accountType === "user"}
              onChange={() => {
                setAccountType("user");
                setFarmError(null);
              }}
              className="mt-1"
            />
            <span>
              <span className="font-semibold">User (Buyer)</span>
              <span className="block text-body-sm text-on-surface-muted">
                Browse harvests, place pre-orders and pay online.
              </span>
            </span>
          </label>
          <label
            htmlFor="register-account-operator"
            className={`flex cursor-pointer items-start gap-2 rounded-md border p-3 transition-colors ${
              accountType === "operator" ? "border-primary bg-sage/40" : "border-border bg-surface"
            }`}
          >
            <input
              id="register-account-operator"
              type="radio"
              name="accountType"
              value="operator"
              checked={accountType === "operator"}
              onChange={() => setAccountType("operator")}
              className="mt-1"
            />
            <span>
              <span className="font-semibold">Operator (Farmer group)</span>
              <span className="block text-body-sm text-on-surface-muted">
                Sell harvests. An admin must verify your account first.
              </span>
            </span>
          </label>
        </div>
      </Field>
      {accountType === "operator" ? (
        <Field
          label="Farm / Group Name"
          htmlFor="register-farm"
          required
          error={farmError ?? undefined}
          hint="Shown to buyers on your harvest batches."
        >
          <Input id="register-farm" name="farmName" placeholder="e.g. Barind Mango Growers" required />
        </Field>
      ) : null}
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
