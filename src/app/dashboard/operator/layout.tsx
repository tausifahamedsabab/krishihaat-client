import type { ReactNode } from "react";

import { AuthGuard } from "@/components/dashboard/auth-guard";

export default function OperatorDashboardLayout({ children }: { children: ReactNode }) {
  return <AuthGuard requiredRole="operator">{children}</AuthGuard>;
}
