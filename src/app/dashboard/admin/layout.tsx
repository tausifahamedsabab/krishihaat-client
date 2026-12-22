import type { ReactNode } from "react";

import { AuthGuard } from "@/components/dashboard/auth-guard";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return <AuthGuard requiredRole="admin">{children}</AuthGuard>;
}
