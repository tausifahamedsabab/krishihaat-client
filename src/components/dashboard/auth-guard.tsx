"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Home,
  LayoutDashboard,
  LogOut,
  PackagePlus,
  ReceiptText,
  ShieldCheck,
  Sprout,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { getDashboardPathForRole, getRoleLabel, type UserRole } from "@/lib/auth-types";

interface NavItemDefinition {
  label: string;
  href: string;
  icon: LucideIcon;
}

const NAV_ITEMS_BY_ROLE: Record<UserRole, NavItemDefinition[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: PackagePlus },
    { label: "Payment History", href: "/dashboard/user/payments", icon: Wallet },
    { label: "AI Assistant", href: "/dashboard/user/ai-assistant", icon: Bot },
    { label: "Profile", href: "/dashboard/user/profile", icon: User },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add Batch", href: "/dashboard/operator/batches/new", icon: Sprout },
    { label: "My Batches", href: "/dashboard/operator/batches", icon: PackagePlus },
    { label: "Profile", href: "/dashboard/operator/profile", icon: User },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: PackagePlus },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
    { label: "Profile", href: "/dashboard/admin/profile", icon: User },
  ],
};

export function AuthGuard({
  requiredRole,
  children,
}: {
  /** A specific role, or "any" for authenticated shared pages (e.g. notifications). */
  requiredRole: UserRole | "any";
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isPending, signOut } = useAuth();

  const isWrongRole = Boolean(user && requiredRole !== "any" && user.role !== requiredRole);
  const redirectTarget =
    user && requiredRole !== "any" && user.role !== requiredRole && requiredRole === "user"
      ? getDashboardPathForRole(user.role)
      : null;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
      return;
    }
    if (redirectTarget) {
      router.replace(redirectTarget);
    }
  }, [isPending, user, pathname, redirectTarget, router]);

  if (isPending || !user || redirectTarget) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
        <span className="sr-only">Loading your dashboard…</span>
      </div>
    );
  }

  const roleLabel = getRoleLabel(user.role);
  const navItems = NAV_ITEMS_BY_ROLE[user.role];

  const signOutButton = (
    <Button variant="ghost" size="sm" onClick={() => void signOut()}>
      <LogOut className="h-4 w-4" aria-hidden="true" />
      Sign out
    </Button>
  );

  const shell = (content: ReactNode) => (
    <DashboardShell
      items={navItems}
      user={{ name: user.name, roleLabel, farmName: user.farmName ?? undefined }}
      searchPlaceholder={
        user.role === "admin"
          ? "Search users, batches…"
          : user.role === "operator"
            ? "Search batches, buyers…"
            : "Search orders, crops…"
      }
      topbarActions={signOutButton}
    >
      {content}
    </DashboardShell>
  );

  if (isWrongRole && requiredRole !== "any") {
    return shell(
      <div className="mx-auto max-w-2xl py-14 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-danger-tint text-danger">
          <ShieldCheck className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-headline-lg font-semibold text-on-surface">
          This area is for {getRoleLabel(requiredRole).toLowerCase()}s
        </h1>
        <p className="mt-3 text-body-lg text-on-surface-muted">
          You are signed in as a {roleLabel.toLowerCase()}. Head to your own
          dashboard instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={getDashboardPathForRole(user.role)}>Go to my dashboard</Button>
          <Button href="/" variant="outline">
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Button>
        </div>
      </div>,
    );
  }

  const isOperatorProfilePath = pathname === "/dashboard/operator/profile";

  if (requiredRole === "operator" && !user.isVerified && !isOperatorProfilePath) {
    return shell(
      <div className="mx-auto max-w-2xl py-14">
        <Card>
          <CardContent className="py-10 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-tint text-on-accent-tint">
              <ShieldCheck className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-headline-lg font-semibold text-on-surface">
              Verification pending
            </h1>
            <p className="mx-auto mt-3 max-w-md text-body-md text-on-surface-muted">
              {user.farmName
                ? `Your operator application for “${user.farmName}” is being reviewed by a KrishiHaat admin. You will be able to create harvest batches once verification is approved.`
                : "Your operator application is being reviewed by a KrishiHaat admin. Add your farm/group name in your profile so we can verify your group, and check back soon."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button href="/batches">Browse Harvest Batches</Button>
              <Button href="/" variant="outline">
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>,
    );
  }

  return shell(children);
}
