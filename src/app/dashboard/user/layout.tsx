import type { ReactNode } from "react";

import { AuthGuard } from "@/components/dashboard/auth-guard";

export default function BuyerDashboardLayout({ children }: { children: ReactNode }) {
  return <AuthGuard requiredRole="user">{children}</AuthGuard>;
}
