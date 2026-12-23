import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, MapPin, Package, Truck } from "lucide-react";

import { BatchStatusBadge, formatBdt } from "@/components/features/batches/batch-card";
import { PreorderSection } from "@/components/features/batches/preorder-section";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ApiClientError, formatHarvestDate, getBatchById } from "@/lib/api/batches";

export const dynamic = "force-dynamic";

interface BatchDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function BatchDetailsPage({ params }: BatchDetailsPageProps) {
  const { id } = await params;

  let batch: Awaited<ReturnType<typeof getBatchById>>;
  try {
    batch = await getBatchById(id);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      notFound();
    }
    const message =
      error instanceof ApiClientError
        ? error.message
        : "This harvest batch could not be loaded right now.";
    const isMaintenance = error instanceof ApiClientError && error.code === "MAINTENANCE_MODE";
    return (
      <section className="container py-14">
        <ErrorState
          title={isMaintenance ? "Under maintenance" : "Could not load this harvest batch"}
          message={message}
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button href={`/batches/${encodeURIComponent(id)}`} variant="outline">
                Try again
              </Button>
              <Button href="/batches" variant="ghost">
                Back to Harvest Batches
              </Button>
            </div>
          }
        />
      </section>
    );
  }

  const bookedPercent =
    batch.totalKg > 0
      ? Math.max(0, Math.min(100, Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100)))
      : 0;
  const isSoldOut = batch.availableKg <= 0;
  const isOpenStatus = batch.status === "open";
  // Extra feature flag: stock-out preorder is off unless explicitly enabled.
  const stockOutPreorderEnabled = process.env.NEXT_PUBLIC_ENABLE_STOCK_OUT_PREORDER === "true";

  return (
    <section className="container py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Harvest Batches", href: "/batches" },
          { label: batch.title },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-md shadow-card">
            <Image
              src={batch.image ?? "/images/design/mango-crate.webp"}
              alt={batch.image ? batch.title : `${batch.crop.name} harvest from ${batch.district}`}
              width={1200}
              height={896}
              priority
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <BatchStatusBadge status={batch.status} />
              {isOpenStatus ? (
                <Badge tone={isSoldOut ? "amber" : "green"} dot>
                  {isSoldOut
                    ? stockOutPreorderEnabled
                      ? "Stock Out · Preorder"
                      : "Sold Out"
                    : "Available Now · Normal Order"}
                </Badge>
              ) : null}
            </div>
          </div>

          <h1 className="mt-7 font-display text-display-lg-mobile font-semibold leading-tight text-on-surface sm:text-headline-lg">
            {batch.title}
          </h1>
          <p className="mt-2 text-body-lg text-on-surface-muted">
            {batch.crop.name} · {batch.category}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-label-lg text-on-surface">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
              {batch.district}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-5 w-5 text-primary" aria-hidden="true" />
              Harvest · {formatHarvestDate(batch.harvestDate)}
            </span>
            <span className="flex items-center gap-1.5">
              <Package className="h-5 w-5 text-primary" aria-hidden="true" />
              {batch.availableKg.toLocaleString("en-US")} kg available
            </span>
          </div>

          <div className="mt-6">
            <div
              role="progressbar"
              aria-valuenow={bookedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${bookedPercent}% booked`}
              className="h-2.5 overflow-hidden rounded-full bg-sage"
            >
              <div className="h-full rounded-full bg-accent" style={{ width: `${bookedPercent}%` }} />
            </div>
            <p className="mt-2 text-label-md font-semibold tabular-nums text-on-accent-tint">
              {isSoldOut ? "Fully booked" : `${bookedPercent}% booked`}
            </p>
          </div>

          {batch.description ? (
            <div className="mt-9">
              <h2 className="font-headline text-headline-md font-semibold text-on-surface">
                Harvest Description
              </h2>
              <p className="mt-3 whitespace-pre-line text-body-lg leading-relaxed text-on-surface-muted">
                {batch.description}
              </p>
            </div>
          ) : null}

          <div className="mt-9 rounded-md border border-border bg-surface p-6 shadow-card">
            <h2 className="font-headline text-headline-md font-semibold text-on-surface">
              Farm &amp; Packing Details
            </h2>
            <dl className="mt-4 grid gap-4 text-body-md sm:grid-cols-2">
              <div>
                <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                  Farmer group
                </dt>
                <dd className="mt-1 flex flex-wrap items-center gap-1.5 font-semibold text-on-surface">
                  {batch.farmName}
                  {batch.farmVerified ? (
                    <BadgeCheck className="h-4 w-4 text-primary" aria-label="Verified farmer group" />
                  ) : null}
                  <span className="block w-full text-label-sm font-normal text-on-surface-muted">
                    Operator: {batch.operatorName ?? "Verified operator"} · {batch.district}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                  District
                </dt>
                <dd className="mt-1 text-on-surface">{batch.district}</dd>
              </div>
              <div>
                <dt className="text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                  Farm-gate price
                </dt>
                <dd className="mt-1 tabular-nums text-on-surface">
                  {formatBdt(batch.pricePerKg)} / kg
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-label-md font-semibold uppercase tracking-wide text-on-surface-muted">
                  <Truck className="h-4 w-4" aria-hidden="true" /> Delivery
                </dt>
                <dd className="mt-1 tabular-nums text-on-surface">
                  {formatBdt(batch.deliveryCharge)} · minimum order {batch.minOrderKg} kg
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Order summary">
          <PreorderSection batch={batch} />
        </aside>
      </div>
    </section>
  );
}
