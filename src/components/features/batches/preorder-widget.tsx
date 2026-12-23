"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Lock, Minus, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { RetryCountdown } from "@/components/ui/retry-countdown";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatBdt } from "@/components/features/batches/batch-card";
import { ApiRequestError } from "@/lib/api/http";
import { DISTRICT_OPTIONS } from "@/lib/districts";

export interface PreorderWidgetBatch {
  id: string;
  status: string;
  harvestDate: string;
  pricePerKg: number;
  deliveryCharge: number;
  minOrderKg: number;
  availableKg: number;
}

interface PreorderWidgetProps {
  batch: PreorderWidgetBatch;
  isAuthenticated?: boolean;
  /** Role of the signed-in viewer; only "user" (buyer) may place orders. */
  viewerRole?: string | null;
  /** Signed-in buyer identity shown as read-only fields. */
  buyerName?: string | null;
  buyerEmail?: string | null;
  /** Extra feature flag; defaults to NEXT_PUBLIC_ENABLE_STOCK_OUT_PREORDER. */
  stockOutPreorderEnabled?: boolean;
  onSubmitOrder?: (input: {
    quantityKg: number;
    fullName: string;
    phone: string;
    district: string;
    address: string;
  }) => Promise<void>;
}

/** UTC calendar day, mirroring the server's harvest-date rule. */
function startOfUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Extra feature flag: stock-out preorders are off unless explicitly enabled. */
const STOCK_OUT_PREORDER_DEFAULT =
  process.env.NEXT_PUBLIC_ENABLE_STOCK_OUT_PREORDER === "true";

export function PreorderWidget({
  batch,
  isAuthenticated = false,
  viewerRole = null,
  buyerName = null,
  buyerEmail = null,
  stockOutPreorderEnabled = STOCK_OUT_PREORDER_DEFAULT,
  onSubmitOrder,
}: PreorderWidgetProps) {
  const [quantityKg, setQuantityKg] = useState(batch.minOrderKg);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderSavedPaymentFailed, setOrderSavedPaymentFailed] = useState(false);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | undefined>(undefined);
  const [countdownActive, setCountdownActive] = useState(false);

  // PDF rules: orders only from an Open batch whose harvest date has not
  // passed, and only by buyers. Sold-out batches are disabled unless the
  // stock-out preorder extra feature is explicitly enabled.
  const isOpenStatus = batch.status === "open";
  const harvestDay = startOfUtcDay(new Date(batch.harvestDate));
  const today = startOfUtcDay(new Date());
  const isHarvestPassed = harvestDay < today;
  const isSoldOut = batch.availableKg <= 0;
  const isStockOutPreorder = isSoldOut && stockOutPreorderEnabled;
  const isBuyer = viewerRole === "user";

  const closedReason = !isOpenStatus
    ? "This batch is not open for orders."
    : isHarvestPassed
      ? "The harvest date for this batch has passed."
      : isSoldOut && !stockOutPreorderEnabled
        ? "Sold Out"
        : null;

  const canOrder = closedReason === null && (!isAuthenticated || isBuyer);

  const totals = useMemo(() => {
    const subtotal = quantityKg * batch.pricePerKg;
    return { subtotal, total: subtotal + batch.deliveryCharge };
  }, [batch.deliveryCharge, batch.pricePerKg, quantityKg]);

  const quantityError =
    !Number.isInteger(quantityKg) || quantityKg <= 0
      ? "Quantity must be a whole number of kilograms."
      : quantityKg < batch.minOrderKg
        ? `Minimum order is ${batch.minOrderKg} kg for this batch.`
        : !isStockOutPreorder && quantityKg > batch.availableKg
          ? `Only ${batch.availableKg} kg is available.`
          : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onSubmitOrder || quantityError) return;

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    setSubmitError(null);
    setOrderSavedPaymentFailed(false);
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
      const savedButUnpaid = error instanceof ApiRequestError && error.code === "ORDER_SAVED_PAYMENT_FAILED";
      setOrderSavedPaymentFailed(savedButUnpaid);
      setSubmitError(message);
      toast.error(savedButUnpaid ? "Order saved - finish payment from My Orders" : "Your order could not be placed", { description: message });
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
      aria-label={
        closedReason
          ? "Batch ordering is closed"
          : isStockOutPreorder
            ? "Preorder this harvest"
            : "Order this harvest"
      }
    >
      <h2 className="font-headline text-headline-md font-semibold text-on-surface">
        {closedReason ? "Batch Closed" : isStockOutPreorder ? "Preorder" : "Normal Order"}
      </h2>
      <p className="mt-1 text-body-md text-on-surface-muted">
        Farm-gate price{" "}
        <span className="font-semibold tabular-nums text-primary">{formatBdt(batch.pricePerKg)} / kg</span>{" "}
        · Minimum {batch.minOrderKg} kg
      </p>
      {isStockOutPreorder ? (
        <p className="mt-3 rounded-xl bg-accent-tint px-4 py-3 text-body-md text-on-accent-tint">
          This harvest is stocked out. Preorders join a first-come, first-served queue:
          when new stock arrives it is allocated to the oldest preorder first (full
          quantity only), and you get 24 hours to pay once allocated.
        </p>
      ) : null}
      {isAuthenticated && !isBuyer ? (
        <p className="mt-3 rounded-xl bg-neutral-tint px-4 py-3 text-body-md text-on-neutral-tint">
          Only buyers can place orders.
        </p>
      ) : null}

      <div className="mt-5 space-y-4">
        <Field label="Full Name" htmlFor="order-full-name" required>
          <Input
            id="order-full-name"
            name="fullName"
            autoComplete="name"
            placeholder="Your full name"
            required
            defaultValue={buyerName ?? ""}
            readOnly={Boolean(buyerName)}
            aria-readonly={Boolean(buyerName)}
            disabled={!canOrder}
          />
        </Field>
        {buyerEmail ? (
          <Field label="Email" htmlFor="order-email">
            <Input id="order-email" name="email" type="email" value={buyerEmail} readOnly aria-readonly="true" disabled={!canOrder} />
          </Field>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone Number" htmlFor="order-phone" required>
            <Input id="order-phone" name="phone" type="tel" autoComplete="tel" placeholder="01XXX-XXXXXX" required disabled={!canOrder} />
          </Field>
          <Field label="Delivery District" htmlFor="order-district" required>
            <Select id="order-district" name="district" required defaultValue="" disabled={!canOrder}>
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
        </div>
        <Field label="Delivery Address" htmlFor="order-address" required>
          <Textarea id="order-address" name="address" placeholder="House, road, area…" required disabled={!canOrder} />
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
              disabled={!canOrder || quantityKg <= batch.minOrderKg}
              onClick={() => setQuantityKg((value) => Math.max(batch.minOrderKg, value - 1))}
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Input
              id="order-quantity"
              name="quantityKg"
              type="number"
              min={batch.minOrderKg}
              max={isStockOutPreorder ? undefined : batch.availableKg}
              step={1}
              value={quantityKg}
              disabled={!canOrder}
              onChange={(event) => setQuantityKg(Number(event.target.value))}
              aria-invalid={Boolean(quantityError)}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Increase quantity"
              disabled={!canOrder || (!isStockOutPreorder && quantityKg >= batch.availableKg)}
              onClick={() =>
                setQuantityKg((value) =>
                  isStockOutPreorder ? value + 1 : Math.min(batch.availableKg, value + 1),
                )
              }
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
          <FormAlert variant="error" title={orderSavedPaymentFailed ? "Order saved - payment not started" : isStockOutPreorder ? "Could not place pre-order" : "Could not place order"} description={submitError} />
          {typeof retryAfterSeconds === "number" && retryAfterSeconds > 0 && countdownActive ? (
            <div className="flex items-center gap-3">
              <RetryCountdown seconds={retryAfterSeconds} onElapsed={() => setCountdownActive(false)} />
              <p className="text-body-sm text-on-surface-muted">Please wait before trying again.</p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5">
        {!canOrder ? (
          <Button type="button" variant="outline" disabled className="w-full">
            {closedReason ?? "Only buyers can place orders."}
          </Button>
        ) : isAuthenticated ? (
          <Button type="submit" variant="primary" loading={submitting} disabled={Boolean(quantityError) || countdownActive} className="w-full">
            {isStockOutPreorder ? "Preorder Now" : "Order Now"}
          </Button>
        ) : (
          <div className="space-y-2">
            <Button href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`} variant="primary" className="w-full">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {isStockOutPreorder ? "Sign in to Pre-order" : "Sign in to Order"}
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
