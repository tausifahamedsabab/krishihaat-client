"use client";

import { ArrowRight, Bot, PackagePlus, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";

export default function BuyerOverviewPage() {
  const { user } = useAuth();
  const firstName = user?.name.split(/\s+/)[0] ?? "there";

  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Overview</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Good morning, {firstName}
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Your seasonal pre-orders, payments and harvest updates live here.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="py-6">
            <PackagePlus className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-title text-title-md font-semibold">My Orders</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              Track every pre-order from pending payment to delivery.
            </p>
            <Button href="/dashboard/user/orders" variant="outline" size="sm" className="mt-4">
              View orders
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-6">
            <Wallet className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-title text-title-md font-semibold">Payment History</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              Review your SSLCommerz payment records and statuses.
            </p>
            <Button href="/dashboard/user/payments" variant="outline" size="sm" className="mt-4">
              View payments
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-6">
            <Bot className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-title text-title-md font-semibold">AI Assistant</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              Ask about seasonal mangoes, delivery districts, or storage.
            </p>
            <Button href="/dashboard/user/ai-assistant" variant="outline" size="sm" className="mt-4">
              Open assistant
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div>
            <h2 className="font-title text-title-md font-semibold">Looking for your next harvest?</h2>
            <p className="mt-1 text-body-md text-on-surface-muted">
              New seasonal batches open regularly — reserve early before they sell out.
            </p>
          </div>
          <Button href="/batches">Explore Open Batches</Button>
        </CardContent>
      </Card>
    </div>
  );
}
