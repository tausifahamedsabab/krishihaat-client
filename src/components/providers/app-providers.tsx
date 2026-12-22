"use client";

import type { ReactNode } from "react";

import { ToastProvider, Toaster } from "@/components/ui/toast";
import { OfflineBanner } from "@/components/ui/offline-banner";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <OfflineBanner />
      {children}
      <Toaster />
    </ToastProvider>
  );
}
