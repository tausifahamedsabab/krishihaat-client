"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";

import { OfflineBanner } from "@/components/ui/offline-banner";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <>
      <OfflineBanner />
      {children}
      <Toaster richColors position="top-center" />
    </>
  );
}
