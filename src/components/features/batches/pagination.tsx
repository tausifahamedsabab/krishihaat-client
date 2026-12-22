import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

export function Pagination({ page, totalPages, buildHref }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={buildHref(page - 1)}
          className="inline-flex h-10 items-center gap-1 rounded-full border border-border bg-surface px-4 text-label-md font-semibold text-primary transition-colors hover:bg-sage/70"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-10 cursor-not-allowed items-center gap-1 rounded-full border border-border bg-surface px-4 text-label-md font-semibold text-on-surface-muted opacity-50"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </span>
      )}

      {pages.map((pageNumber) => (
        <Link
          key={pageNumber}
          href={buildHref(pageNumber)}
          aria-current={pageNumber === page ? "page" : undefined}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-label-md font-semibold tabular-nums transition-colors",
            pageNumber === page
              ? "bg-primary text-white"
              : "border border-border bg-surface text-primary hover:bg-sage/70",
          )}
        >
          {pageNumber}
        </Link>
      ))}

      {page < totalPages ? (
        <Link
          href={buildHref(page + 1)}
          className="inline-flex h-10 items-center gap-1 rounded-full border border-border bg-surface px-4 text-label-md font-semibold text-primary transition-colors hover:bg-sage/70"
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-10 cursor-not-allowed items-center gap-1 rounded-full border border-border bg-surface px-4 text-label-md font-semibold text-on-surface-muted opacity-50"
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
