"use client";

import { PackagePlus, Sprout, Users, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const shortcuts = [
  {
    icon: Sprout,
    title: "Crops",
    description: "Manage the marketplace crop catalog.",
    href: "/dashboard/admin/crops",
    action: "Manage crops",
  },
  {
    icon: Users,
    title: "Users",
    description: "Verify operators and manage account roles.",
    href: "/dashboard/admin/users",
    action: "Manage users",
  },
  {
    icon: PackagePlus,
    title: "All Batches",
    description: "Oversee every harvest batch on the marketplace.",
    href: "/dashboard/admin/batches",
    action: "View batches",
  },
  {
    icon: Wallet,
    title: "Transactions",
    description: "Review payment records across the marketplace.",
    href: "/dashboard/admin/transactions",
    action: "View transactions",
  },
];

export default function AdminOverviewPage() {
  return (
    <div>
      <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Overview</p>
      <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
        Marketplace Operations
      </h1>
      <p className="mt-2 max-w-2xl text-body-lg text-on-surface-muted">
        Crops, users, batches and transactions — everything in one place.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {shortcuts.map((shortcut) => {
          const Icon = shortcut.icon;
          return (
            <Card key={shortcut.href}>
              <CardContent className="py-6">
                <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                <h2 className="mt-3 font-title text-title-md font-semibold">{shortcut.title}</h2>
                <p className="mt-1 text-body-md text-on-surface-muted">{shortcut.description}</p>
                <Button href={shortcut.href} variant="outline" size="sm" className="mt-4">
                  {shortcut.action}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
