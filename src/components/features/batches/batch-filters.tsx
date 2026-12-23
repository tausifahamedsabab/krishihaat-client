"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  BATCH_CATEGORIES,
  BATCH_SORT_OPTIONS,
} from "@/lib/api/types";
import { DISTRICT_OPTIONS } from "@/lib/districts";

export function BatchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("search") ?? "");
  const isFirstRender = useRef(true);

  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? BATCH_SORT_OPTIONS[0].value;

  function updateParams(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const handle = setTimeout(() => {
      updateParams({ search: query.trim() });
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasActiveFilters = Boolean(query || category || district);

  return (
    <div className="rounded-md border border-border bg-surface p-4 shadow-card sm:p-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr_auto] xl:items-end">
        <Field label="Search" htmlFor="batch-search">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
            />
            <Input
              id="batch-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by batch title or crop"
              className="pl-10"
            />
          </div>
        </Field>

        <Field label="Category" htmlFor="batch-category">
          <Select
            id="batch-category"
            value={category}
            onChange={(event) => updateParams({ category: event.target.value })}
          >
            <option value="">All Categories</option>
            {BATCH_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="District" htmlFor="batch-district">
          <Select
            id="batch-district"
            value={district}
            onChange={(event) => updateParams({ district: event.target.value })}
          >
            <option value="">All Districts</option>
            {DISTRICT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Sort by" htmlFor="batch-sort">
          <Select
            id="batch-sort"
            value={sort}
            onChange={(event) => updateParams({ sort: event.target.value })}
          >
            {BATCH_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Button
          variant="outline"
          href="/batches"
          disabled={!hasActiveFilters && sort === BATCH_SORT_OPTIONS[0].value}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </Button>
      </div>
    </div>
  );
}
