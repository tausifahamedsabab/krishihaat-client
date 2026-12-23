"use client";

import type { ReactNode } from "react";
import { Menu, Search } from "lucide-react";

import { NotificationBell } from "@/components/dashboard/notification-bell";

interface DashboardTopbarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onMenuClick?: () => void;
  actions?: ReactNode;
  user?: { name: string; roleLabel: string; image?: string | null };
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function DashboardTopbar({
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  onMenuClick,
  actions,
  user,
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
          <NotificationBell />
          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage text-label-md font-bold text-primary-deep">
                {user.image ? (
                  // Arbitrary avatar hosts (Google, ImgBB); next/image domains can't cover all.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  getInitials(user.name)
                )}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-32 truncate text-label-md font-semibold text-on-surface">
                  {user.name}
                </span>
                <span className="block text-label-sm text-on-surface-muted">{user.roleLabel}</span>
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
