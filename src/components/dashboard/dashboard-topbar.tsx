"use client";

import type { ReactNode } from "react";
import { Bell, Menu, Search } from "lucide-react";

interface DashboardTopbarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onMenuClick?: () => void;
  actions?: ReactNode;
}

export function DashboardTopbar({
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  onMenuClick,
  actions,
}: DashboardTopbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-cream/90 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        {onMenuClick ? (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-sage/70 lg:hidden"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        ) : null}

        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search"
            className="h-11 w-full rounded-full border border-border bg-surface py-2 pl-10 pr-4 text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent/60"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {actions}
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-sage/70"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent" />
          </button>
        </div>
      </div>
    </header>
  );
}
