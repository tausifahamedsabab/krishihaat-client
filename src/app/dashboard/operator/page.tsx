"use client";

import { PackagePlus, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";

export default function OperatorOverviewPage() {
  const { user } = useAuth();

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Overview</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        {user?.farmName ?? "Operator Overview"}
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Publish harvest batches, follow their pre-orders, and dispatch each
        batch when the harvest is ready.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="py-6">
            <Sprout className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-title text-title-md font-semibold">Add a batch</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              Create a new harvest batch with quantity, price and harvest date.
            </p>
            <Button href="/dashboard/operator/batches/new" size="sm" className="mt-4">
              Add Harvest Batch
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-6">
            <PackagePlus className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-title text-title-md font-semibold">My batches</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              Track batch status from Open through Dispatched to Delivered.
            </p>
            <Button href="/dashboard/operator/batches" variant="outline" size="sm" className="mt-4">
              View my batches
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
