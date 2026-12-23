"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, type LucideIcon } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface DashboardUserInfo {
  name: string;
  roleLabel: string;
  farmName?: string;
  image?: string | null;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function DashboardSidebar({
  items,
  user,
  onNavigate,
  className,
}: {
  items: DashboardNavItem[];
  user: DashboardUserInfo;
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div className={cn("flex h-full flex-col bg-surface", className)}>
      <div className="border-b border-border px-5 py-4">
        <Logo />
      </div>

      <nav aria-label="Dashboard" className="flex-1 select-none space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-full px-4 py-2.5 text-label-lg text-on-surface transition-colors hover:bg-sage/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                isActive && "bg-sage font-semibold text-primary-deep",
              )}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-md bg-cream px-3 py-2.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-label-md font-bold text-white"
          >
            {getInitials(user.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-label-lg font-semibold text-on-surface">
              {user.name}
            </span>
            <span className="block truncate text-label-sm text-on-surface-muted">
              {user.farmName ?? user.roleLabel}
            </span>
          </span>
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="mt-3 flex items-center gap-2 rounded-full px-4 py-2 text-label-md text-on-surface-muted transition-colors hover:bg-sage/70 hover:text-primary-deep"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
