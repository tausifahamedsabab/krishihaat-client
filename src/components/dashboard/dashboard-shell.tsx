"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

import {
  DashboardSidebar,
  type DashboardNavItem,
  type DashboardUserInfo,
} from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/layout/breadcrumbs";

export interface DashboardShellProps {
  items: DashboardNavItem[];
  user: DashboardUserInfo;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  breadcrumbs?: BreadcrumbItem[];
  topbarActions?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  items,
  user,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  breadcrumbs,
  topbarActions,
  children,
}: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-border lg:block">
        <DashboardSidebar items={items} user={user} />
      </aside>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard navigation">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-primary-deep/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-border shadow-card-hover">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-primary hover:bg-sage/70"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <DashboardSidebar items={items} user={user} onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          searchPlaceholder={searchPlaceholder}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onMenuClick={() => setMobileNavOpen(true)}
          actions={topbarActions}
          user={user}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {breadcrumbs && breadcrumbs.length > 0 ? (
            <div className="mb-5">
              <Breadcrumbs items={breadcrumbs} />
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
