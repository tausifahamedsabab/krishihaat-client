import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-sage/70", className)} />;
}

export function BatchCardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-md border border-border bg-surface shadow-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-9 w-full rounded-full" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-md border border-border bg-surface p-5 shadow-card">
      <Skeleton className="h-10 w-10 rounded-full" />
      <Skeleton className="mt-4 h-4 w-1/2" />
      <Skeleton className="mt-2 h-8 w-2/3" />
    </div>
  );
}
