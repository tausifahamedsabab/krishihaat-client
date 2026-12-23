import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarDays, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface BatchCardData {
  id: string;
  title: string;
  cropName: string;
  category?: string;
  district: string;
  harvestDateLabel: string;
  farmName: string;
  farmVerified?: boolean;
  pricePerKg: number;
  kgLeft: number;
  totalKg?: number;
  imageSrc: string;
  imageAlt: string;
  status: string;
}

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatBdt(value: number): string {
  return `BDT ${numberFormatter.format(value)}`;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function BatchStatusBadge({ status }: { status: string }) {
  return <StatusBadge status={status} />;
}

export function BatchCard({ batch }: { batch: BatchCardData }) {
  const isOpenStatus = batch.status === "Open";
  const isStockOut = batch.kgLeft <= 0 || batch.status.toLowerCase() === "soldout";
  const isFewLeft = !isStockOut && batch.kgLeft > 0 && batch.kgLeft <= 100;
  // Extra feature flag: stock-out preorder is off unless explicitly enabled.
  const stockOutPreorderEnabled = process.env.NEXT_PUBLIC_ENABLE_STOCK_OUT_PREORDER === "true";
  const progressPercent =
    batch.totalKg && batch.totalKg > 0
      ? Math.max(0, Math.min(100, Math.round(((batch.totalKg - batch.kgLeft) / batch.totalKg) * 100)))
      : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-surface shadow-card transition-all duration-card-hover ease-card-hover hover:-translate-y-1.5 hover:shadow-card-hover">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/batches/${batch.id}`} aria-label={`View ${batch.title}`} className="block h-full w-full">
          <Image
            src={batch.imageSrc}
            alt={batch.imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className={cn(
              "object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105",
              isStockOut && "opacity-70 grayscale-[35%]",
            )}
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <BatchStatusBadge status={batch.status} />
          {isOpenStatus ? (
            <Badge tone={isStockOut ? "amber" : "green"} dot>
              {isStockOut
                ? stockOutPreorderEnabled
                  ? "Stock Out · Preorder"
                  : "Sold Out"
                : "Available Now · Normal Order"}
            </Badge>
          ) : null}
          {isFewLeft ? <StatusBadge status="few_left" /> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-label-md font-semibold text-primary">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          {batch.district}
          {batch.category ? (
            <span className="font-normal text-on-surface-muted">· {batch.category}</span>
          ) : null}
        </p>
        <h3 className="mt-1.5 font-headline text-headline-md font-semibold leading-snug text-on-surface">
          <Link href={`/batches/${batch.id}`} className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">
            {batch.title}
          </Link>
        </h3>
        <p className="mt-1 text-body-sm text-on-surface-muted">{batch.cropName}</p>

        <div className="mt-3 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage text-label-sm font-bold text-primary-deep"
          >
            {getInitials(batch.farmName)}
          </span>
          <span className="flex min-w-0 items-center gap-1 text-label-md font-semibold text-on-surface">
            <span className="truncate">{batch.farmName}</span>
            {batch.farmVerified ? (
              <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified farmer group" />
            ) : null}
          </span>
        </div>

        <dl className="mt-4 space-y-1.5 text-label-md text-on-surface-muted">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Harvest date</dt>
            <dd>Harvest · {batch.harvestDateLabel}</dd>
          </div>
        </dl>

        {progressPercent !== null ? (
          <div className="mt-3">
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${progressPercent}% booked`}
              className="h-2 overflow-hidden rounded-full bg-sage"
            >
              <div className="h-full rounded-full bg-accent" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="mt-1.5 text-label-sm font-semibold text-on-accent-tint">
              {isStockOut
                ? "Stock out"
                : `${numberFormatter.format(batch.kgLeft)} kg left · ${progressPercent}% booked`}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-label-md font-semibold text-primary-deep">
            {isStockOut ? "Stock out" : `${numberFormatter.format(batch.kgLeft)} kg left`}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="font-title text-title-lg font-semibold tabular-nums text-on-surface">
            {formatBdt(batch.pricePerKg)}
            <span className="text-label-md font-normal text-on-surface-muted"> / kg</span>
          </p>
        </div>

        <div className="pt-3">
          {!isOpenStatus ? (
            <Button variant="outline" disabled className="w-full">
              {batch.status === "Dispatched" ? "View Details" : "Batch Closed"}
            </Button>
          ) : isStockOut && !stockOutPreorderEnabled ? (
            <Button variant="outline" disabled className="w-full">
              Sold Out
            </Button>
          ) : isStockOut ? (
            <Button href={`/batches/${batch.id}`} variant="primary" className="w-full">
              Preorder
            </Button>
          ) : (
            <Button href={`/batches/${batch.id}`} variant="primary" className="w-full">
              View Details
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
