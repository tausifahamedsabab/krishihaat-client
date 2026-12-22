"use client";

import type { ReactNode } from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { getSellHarvestHref } from "@/lib/auth-types";

/**
 * "Sell Your Harvest" CTA that respects the current session:
 * - while the session is loading, renders an inert loading button so no
 *   incorrect redirect happens (no flash of /register);
 * - authenticated users go directly to the product-creation page;
 * - unauthenticated users go to login with `next` set to that page, where
 *   they can sign in or switch to registration without losing the intent.
 */
export function SellYourHarvestButton({
  children = "Sell Your Harvest",
  ...props
}: Omit<ButtonProps, "children"> & { children?: ReactNode }) {
  const { user, isPending } = useAuth();

  if (isPending) {
    return (
      <Button {...props} href={getSellHarvestHref(false)} loading aria-disabled>
        {children}
      </Button>
    );
  }

  return (
    <Button {...props} href={getSellHarvestHref(Boolean(user))}>
      {children}
    </Button>
  );
}
