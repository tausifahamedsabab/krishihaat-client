import { Suspense } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { BatchCard } from "@/components/features/batches/batch-card";
import { BatchFilters } from "@/components/features/batches/batch-filters";
import { BatchGrid } from "@/components/features/batches/batch-grid";
import { Pagination } from "@/components/features/batches/pagination";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiClientError, getBatches, toBatchCardData } from "@/lib/api/batches";
import { BATCH_PAGE_SIZE, BATCH_SORT_OPTIONS } from "@/lib/api/types";

export const dynamic = "force-dynamic";

interface BatchesPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    district?: string;
    crop?: string;
    cropId?: string;
    sort?: string;
    page?: string;
  }>;
}

function FiltersFallback() {
  return (
    <div className="rounded-md border border-border bg-surface p-5 shadow-card" aria-hidden="true">
      <Skeleton className="h-11 w-full" />
    </div>
  );
}

export default async function BatchesPage({ searchParams }: BatchesPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  function buildHref(targetPage: number): string {
    const next = new URLSearchParams();
    if (params.search) next.set("search", params.search);
    if (params.category) next.set("category", params.category);
    if (params.district) next.set("district", params.district);
    if (params.crop) next.set("crop", params.crop);
    if (params.cropId) next.set("cropId", params.cropId);
    if (params.sort) next.set("sort", params.sort);
    next.set("page", String(targetPage));
    return `/batches?${next.toString()}`;
  }

  let result: Awaited<ReturnType<typeof getBatches>> | null = null;
  let errorMessage: string | null = null;
  try {
    result = await getBatches({
      search: params.search,
      category: params.category,
      district: params.district,
      crop: params.crop,
      cropId: params.cropId,
      sort: params.sort ?? BATCH_SORT_OPTIONS[0].value,
      page,
      limit: BATCH_PAGE_SIZE,
    });
  } catch (error) {
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "Harvest batches could not be loaded right now.";
  }

  return (
    <section className="container py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Harvest Batches" },
        ]}
      />

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-display-lg-mobile font-semibold text-on-surface sm:text-display-lg">
            Harvest Batches
          </h1>
          <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
            Seasonal lots open for kilogram pre-orders from verified farmer groups.
          </p>
        </div>
        {result ? (
          <p className="text-label-lg tabular-nums text-on-surface-muted" aria-live="polite">
            Showing {result.data.length} of {result.pagination.total} batches
          </p>
        ) : null}
      </div>

      <div className="mt-8">
        <Suspense fallback={<FiltersFallback />}>
          <BatchFilters />
        </Suspense>
      </div>

      {params.crop || params.cropId ? (
        <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full bg-sage px-4 py-1.5 text-label-md font-semibold text-primary-deep">
          Crop: {params.crop ?? "Selected crop"}
          <Link
            href={buildHref(1).replace(/([?&])(crop|chId)=[^&]*&?/g, "$1").replace(/[?&]$/, "")}
            className="underline decoration-accent decoration-2 underline-offset-2 hover:text-danger"
          >
            Clear crop filter
          </Link>
        </p>
      ) : null}

      <div className="mt-8">
        {errorMessage ? (
          <ErrorState
            title={errorMessage.toLowerCase().includes("maintenance") ? "Under maintenance" : "Could not load harvest batches"}
            message={errorMessage}
            action={
              <Button href={buildHref(page)} variant="outline">
                Try again
              </Button>
            }
          />
        ) : result && result.data.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No harvest batches match your filters"
            description="Try a different search term, category or district — or reset the filters to see every open batch."
            action={<Button href="/batches">Reset filters</Button>}
          />
        ) : result ? (
          <>
            <BatchGrid>
              {result.data.map((batch) => (
                <BatchCard key={batch.id} batch={toBatchCardData(batch)} />
              ))}
            </BatchGrid>
            <div className="mt-10">
              <Pagination
                page={result.pagination.page}
                totalPages={result.pagination.totalPages}
                buildHref={buildHref}
              />
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
