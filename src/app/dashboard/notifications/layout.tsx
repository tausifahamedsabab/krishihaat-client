import type { ReactNode } from "react";

import { AuthGuard } from "@/components/dashboard/auth-guard";

export default function NotificationsLayout({ children }: { children: ReactNode }) {
  return <AuthGuard requiredRole="any">{children}</AuthGuard>;
}
