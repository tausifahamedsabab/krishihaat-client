import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 11h14l-1.4 7.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 11Z"></path>
      <path d="M8 11c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6Z"></path>
      <path d="M12 11c0-2.5 1.8-4.5 4.5-4.5"></path>
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
        className,
      )}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary">
        <LogoMark />
      </span>
      <span className="font-headline text-headline-md font-semibold tracking-tight text-primary">
        KrishiHaat
      </span>
    </Link>
  );
}
