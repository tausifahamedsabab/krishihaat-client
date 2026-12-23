"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/dashboard/user/ai-assistant" },
  { label: "About", href: "/about" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, isPending } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 select-none border-b border-border bg-cream/90 backdrop-blur-md">
      <div className="container flex items-center justify-between gap-6 py-4">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-label-lg text-on-surface transition-colors hover:bg-sage/70",
                  isActive && "bg-sage font-semibold text-primary-deep",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isPending ? (
            <span aria-hidden="true" className="h-9 w-24 animate-pulse rounded-full bg-sage/70" />
          ) : user ? (
            <ProfileMenu />
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button href="/login" variant="ghost" size="default">
                Sign in
              </Button>
              <Button href="/register" variant="primary" size="default">
                Register
              </Button>
            </div>
          )}

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-sage/70 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav aria-label="Mobile" className="border-t border-border lg:hidden">
          <div className="container flex flex-col gap-1 py-4">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "rounded-full px-4 py-2.5 text-label-lg text-on-surface hover:bg-sage/70",
                    isActive && "bg-sage font-semibold text-primary-deep",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {!user ? (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Button href="/register" variant="primary" className="flex-1">
                  Register
                </Button>
                <Button href="/login" variant="outline" className="flex-1">
                  Sign in
                </Button>
              </div>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
