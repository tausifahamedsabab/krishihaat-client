import { Suspense } from "react";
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
    q?: string;
    category?: string;
    district?: string;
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
    if (params.q) next.set("q", params.q);
    if (params.category) next.set("category", params.category);
    if (params.district) next.set("district", params.district);
    if (params.sort) next.set("sort", params.sort);
    next.set("page", String(targetPage));
    return `/batches?${next.toString()}`;
  }

  let result: Awaited<ReturnType<typeof getBatches>> | null = null;
  let errorMessage: string | null = null;
  try {
    result = await getBatches({
      q: params.q,
      category: params.category,
      district: params.district,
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

      <div className="mt-8">
        {errorMessage ? (
          <ErrorState
            message={errorMessage}
            action={
              <Button href="/batches" variant="outline">
                Retry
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
