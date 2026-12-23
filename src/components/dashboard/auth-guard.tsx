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
import { ErrorScreen } from "@/components/ui/error-screen";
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
    { label: "Profile", href: "/dashboard/profile", icon: User },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: Sprout },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: PackagePlus },
    { label: "Profile", href: "/dashboard/profile", icon: User },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: PackagePlus },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
    { label: "Profile", href: "/dashboard/profile", icon: User },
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

  useEffect(() => {
    if (isPending || user) return;
    const safePath = pathname && pathname.startsWith("/") && !pathname.startsWith("//") ? pathname : null;
    const next = safePath ? `?next=${encodeURIComponent(safePath)}` : "";
    router.replace(`/login${next}`);
  }, [isPending, user, pathname, router]);

  if (isPending || !user) {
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
      user={{ name: user.name, roleLabel, farmName: user.farmName ?? undefined, image: user.image }}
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

  const isOperatorProfilePath = pathname === "/dashboard/operator/profile";
  const isOperatorOverviewPath = pathname === "/dashboard/operator";
  // A Buyer (role "user") hitting a route that requires the "operator"
  // role is not a 403 dead end: show the operator application flow.
  // Other roles keep the existing 403 behavior.
  const isBuyerOnOperatorRoute = requiredRole === "operator" && user.role === "user";

  if (isWrongRole && requiredRole !== "any" && !isBuyerOnOperatorRoute) {
    return shell(
      <ErrorScreen
        code="Error 403"
        title="This gate is for someone else"
        description="Your account doesn't have access to this page."
        illustrationSrc="/images/design/error-403-illustration.webp"
        illustrationAlt="A locked wooden farm gate with a key hanging nearby"
        illustrationRotation="-rotate-3"
        primaryAction={
          <Button href={getDashboardPathForRole(user.role)}>Go to my dashboard</Button>
        }
        secondaryAction={
          <Button href="/" variant="outline">
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Button>
        }
      />,
    );
  }

  if (requiredRole === "operator" && !isBuyerOnOperatorRoute && !user.isVerified && !isOperatorProfilePath && !isOperatorOverviewPath) {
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

  if (isBuyerOnOperatorRoute) {
    // Buyer on an operator-required route: show the application flow.
    // No farmName yet -> direct them to the buyer profile where they
    // can add their farm/group name. With farmName -> under review.
    return shell(
      <div className="mx-auto max-w-2xl py-14">
        <Card>
          <CardContent className="py-10 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-tint text-on-accent-tint">
              <ShieldCheck className="h-8 w-8" />
            </span>
            <h1 className="mt-5 font-display text-headline-lg font-semibold text-on-surface">
              {user.farmName ? "Operator application pending" : "Become an Operator"}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-body-md text-on-surface-muted">
              {user.farmName
                ? `Your operator application for “${user.farmName}” is being reviewed by a KrishiHaat admin. You will be able to create harvest batches once verification is approved.`
                : "To create harvest batches, add your farm/group name. Fill in the Farm / Group Name on your profile, then we will review your operator application."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {user.farmName ? (
                <Button href="/batches">Browse Harvest Batches</Button>
              ) : (
                <Button href="/dashboard/user/profile">Add your farm / group name</Button>
              )}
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
