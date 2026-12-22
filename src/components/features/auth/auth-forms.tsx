"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const DISTRICT_OPTIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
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

export function LoginForm() {
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Sign-in will be available once authentication is connected.");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
      <Field label="Email Address" htmlFor="login-email" required>
        <Input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </Field>
      <Field label="Password" htmlFor="login-password" required>
        <Input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required />
      </Field>

      {notice ? (
        <p role="status" className="rounded-xl bg-sage px-4 py-3 text-body-md text-primary-deep">
          {notice}
        </p>
      ) : null}

      <Button type="submit" variant="primary" className="w-full">
        Sign In
      </Button>
      <Button type="button" variant="outline" className="w-full">
        <GoogleMark />
        Continue with Google
      </Button>
      <p className="text-center text-body-md text-on-surface-muted">
        New to KrishiHaat?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Registration will be available once authentication is connected.");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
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
        hint="At least 6 characters with one uppercase and one lowercase letter."
      >
        <Input id="register-password" name="password" type="password" autoComplete="new-password" placeholder="Create a password" required minLength={6} />
      </Field>
      <Field label="Address" htmlFor="register-address">
        <Textarea id="register-address" name="address" placeholder="House, road, area…" />
      </Field>

      {notice ? (
        <p role="status" className="rounded-xl bg-sage px-4 py-3 text-body-md text-primary-deep">
          {notice}
        </p>
      ) : null}

      <Button type="submit" variant="primary" className="w-full">
        Create Account
      </Button>
      <Button type="button" variant="outline" className="w-full">
        <GoogleMark />
        Continue with Google
      </Button>
      <p className="text-center text-body-md text-on-surface-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
