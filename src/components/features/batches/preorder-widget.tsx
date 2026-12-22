"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Lock, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { RetryCountdown } from "@/components/ui/retry-countdown";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatBdt } from "@/components/features/batches/batch-card";
import { ApiRequestError } from "@/lib/api/http";

export interface PreorderWidgetBatch {
  id: string;
  status: string;
  listingType?: "ready" | "upcoming";
  harvestDate: string;
  pricePerKg: number;
  deliveryCharge: number;
  minOrderKg: number;
  availableKg: number;
}

interface PreorderWidgetProps {
  batch: PreorderWidgetBatch;
  isAuthenticated?: boolean;
  onSubmitOrder?: (input: {
    quantityKg: number;
    fullName: string;
    phone: string;
    district: string;
    address: string;
  }) => Promise<void>;
}

const deliveryDistricts = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
] as const;

/** UTC calendar day, mirroring the server's harvest-date rule. */
function startOfUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function PreorderWidget({
  batch,
  isAuthenticated = false,
  onSubmitOrder,
}: PreorderWidgetProps) {
  const [quantityKg, setQuantityKg] = useState(batch.minOrderKg);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | undefined>(undefined);
  const [countdownActive, setCountdownActive] = useState(false);

  const isSoldOut = batch.availableKg <= 0;
  // Legacy batches without listingType are upcoming.
  const isReady = (batch.listingType ?? "upcoming") === "ready";
  // Ready stock is harvested/prepared: today's or a past harvest date stays
  // orderable. Upcoming batches need a strictly future UTC harvest day.
  const harvestDay = startOfUtcDay(new Date(batch.harvestDate));
  const today = startOfUtcDay(new Date());
  const isHarvestPassed = !isReady && harvestDay <= today;
  const isOpen = batch.status === "Open" && !isSoldOut && !isHarvestPassed;

  const totals = useMemo(() => {
    const subtotal = quantityKg * batch.pricePerKg;
    return { subtotal, total: subtotal + batch.deliveryCharge };
  }, [batch.deliveryCharge, batch.pricePerKg, quantityKg]);

  const quantityError =
    !Number.isInteger(quantityKg) || quantityKg <= 0
      ? "Quantity must be a whole number of kilograms."
      : quantityKg < batch.minOrderKg
        ? `Minimum order is ${batch.minOrderKg} kg for this batch.`
        : quantityKg > batch.availableKg
          ? `Only ${batch.availableKg} kg is available.`
          : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onSubmitOrder || quantityError) return;

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    setSubmitError(null);
    setRetryAfterSeconds(undefined);
    setCountdownActive(false);
    try {
      await onSubmitOrder({
        quantityKg,
        fullName: String(formData.get("fullName") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        district: String(formData.get("district") ?? ""),
        address: String(formData.get("address") ?? ""),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Your order could not be placed. Please try again.";
      setSubmitError(message);
      if (error instanceof ApiRequestError && typeof error.retryAfterSeconds === "number" && error.retryAfterSeconds > 0) {
        setRetryAfterSeconds(error.retryAfterSeconds);
        setCountdownActive(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-border bg-surface p-5 shadow-card sm:p-6"
      aria-label={isReady ? "Order this harvest" : "Pre-order this harvest"}
    >
      <h2 className="font-headline text-headline-md font-semibold text-on-surface">
        {isReady ? "Normal Order" : "Preorder"}
      </h2>
      <p className="mt-1 text-body-md text-on-surface-muted">
        Farm-gate price{" "}
        <span className="font-semibold tabular-nums text-primary">{formatBdt(batch.pricePerKg)} / kg</span>{" "}
        · Minimum {batch.minOrderKg} kg
      </p>

      <div className="mt-5 space-y-4">
        <Field label="Full Name" htmlFor="order-full-name" required>
          <Input id="order-full-name" name="fullName" autoComplete="name" placeholder="Your full name" required disabled={!isOpen} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone Number" htmlFor="order-phone" required>
            <Input id="order-phone" name="phone" type="tel" autoComplete="tel" placeholder="01XXX-XXXXXX" required disabled={!isOpen} />
          </Field>
          <Field label="Delivery District" htmlFor="order-district" required>
            <Select id="order-district" name="district" required defaultValue="" disabled={!isOpen}>
              <option value="" disabled>
                Select district
              </option>
              {deliveryDistricts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Delivery Address" htmlFor="order-address" required>
          <Textarea id="order-address" name="address" placeholder="House, road, area…" required disabled={!isOpen} />
        </Field>

        <Field
          label="Quantity (kg)"
          htmlFor="order-quantity"
          required
          error={quantityError ?? undefined}
        >
          <div className="flex items-stretch gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Decrease quantity"
              disabled={!isOpen || quantityKg <= batch.minOrderKg}
              onClick={() => setQuantityKg((value) => Math.max(batch.minOrderKg, value - 1))}
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Input
              id="order-quantity"
              name="quantityKg"
              type="number"
              min={batch.minOrderKg}
              max={batch.availableKg}
              step={1}
              value={quantityKg}
              disabled={!isOpen}
              onChange={(event) => setQuantityKg(Number(event.target.value))}
              aria-invalid={Boolean(quantityError)}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Increase quantity"
              disabled={!isOpen || quantityKg >= batch.availableKg}
              onClick={() => setQuantityKg((value) => Math.min(batch.availableKg, value + 1))}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Field>
      </div>

      <dl className="mt-5 space-y-2 border-t border-border pt-4 text-body-md">
        <div className="flex justify-between">
          <dt className="text-on-surface-muted">Subtotal</dt>
          <dd className="font-semibold tabular-nums">{formatBdt(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-on-surface-muted">Delivery charge</dt>
          <dd className="font-semibold tabular-nums">{formatBdt(batch.deliveryCharge)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-title-md font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatBdt(totals.total)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-label-sm text-on-surface-muted">
        Final amounts are calculated and confirmed by the server at checkout.
      </p>

      {submitError ? (
        <div className="mt-4 space-y-3">
          <FormAlert variant="error" title={isReady ? "Could not place order" : "Could not place pre-order"} description={submitError} />
          {typeof retryAfterSeconds === "number" && retryAfterSeconds > 0 && countdownActive ? (
            <div className="flex items-center gap-3">
              <RetryCountdown seconds={retryAfterSeconds} onElapsed={() => setCountdownActive(false)} />
              <p className="text-body-sm text-on-surface-muted">Please wait before trying again.</p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5">
        {isSoldOut ? (
          <Button type="button" variant="destructive" disabled className="w-full">
            Sold Out
          </Button>
        ) : !isOpen ? (
          <Button type="button" variant="outline" disabled className="w-full">
            {isHarvestPassed
              ? "Ordering closed for this harvest"
              : isReady
                ? "Ordering is closed for this batch"
                : "Pre-ordering is closed for this batch"}
          </Button>
        ) : isAuthenticated ? (
          <Button type="submit" variant="primary" loading={submitting} disabled={Boolean(quantityError) || countdownActive} className="w-full">
            {isReady ? "Order Now" : "Pre-order Now"}
          </Button>
        ) : (
          <div className="space-y-2">
            <Button href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`} variant="primary" className="w-full">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {isReady ? "Sign in to Order" : "Sign in to Pre-order"}
            </Button>
            <p className="text-center text-label-sm text-on-surface-muted">
              Create a free account, then return to complete your order.
            </p>
          </div>
        )}
      </div>
    </form>
  );
}
