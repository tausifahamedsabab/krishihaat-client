"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import { getDashboardPathForRole, getRoleLabel } from "@/lib/auth-types";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/**
 * Logged-in navbar entry: profile image (or initials), name, and a dropdown
 * with the role badge, the role dashboard link and logout.
 */
export function ProfileMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (!user) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-2.5 text-on-surface transition-colors hover:bg-sage/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage text-label-md font-bold text-primary-deep">
          {user.image ? (
            // Arbitrary avatar hosts (Google, ImgBB) - next/image domains can't cover all.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-full w-full object-cover" />
          ) : (
            getInitials(user.name)
          )}
        </span>
        <span className="hidden max-w-32 truncate text-label-lg font-semibold sm:block">{user.name}</span>
        <ChevronDown className="h-4 w-4 text-on-surface-muted" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Profile menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 rounded-md border border-border bg-surface p-2 shadow-card-hover"
        >
          <div className="border-b border-border px-3 pb-3 pt-2">
            <p className="truncate font-title text-title-md font-semibold text-on-surface">{user.name}</p>
            <p className="truncate text-label-sm text-on-surface-muted">{user.email}</p>
            <Badge tone="green" className="mt-2">
              {getRoleLabel(user.role)}
            </Badge>
          </div>
          <Link
            role="menuitem"
            href={getDashboardPathForRole(user.role)}
            onClick={() => setOpen(false)}
            className="mt-2 flex items-center gap-2 rounded-sm px-3 py-2 text-body-md font-semibold text-on-surface hover:bg-sage/60"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              toast.success("Signed out");
              void signOut();
            }}
            className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-body-md font-semibold text-danger hover:bg-danger-tint"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
