import type { ReactNode } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

export interface ErrorScreenProps {
  /** Short status label shown in the amber pill, e.g. "Error 500", "Offline", "Maintenance". */
  code?: string;
  /** Main heading. Rendered as an h1. */
  title: string;
  /** Supporting description shown under the heading. */
  description?: string;
  /** Illustration image path (local/public). Rendered inside the leaf-mask frame. */
  illustrationSrc?: string;
  /** Alt text for the illustration. Required when illustrationSrc is provided. */
  illustrationAlt?: string;
  /** Custom illustration node. When provided, replaces the default image frame. */
  illustration?: ReactNode;
  /** Optional small badge overlaid on the illustration (e.g. offline cloud icon). */
  illustrationBadge?: ReactNode;
  /** Rotation class for the leaf-shaped backdrop (e.g. "-rotate-6", "rotate-3"). */
  illustrationRotation?: string;
  /** Primary action (usually a Button). */
  primaryAction?: ReactNode;
  /** Secondary action (usually a Button). */
  secondaryAction?: ReactNode;
  /** Extra content such as a countdown chip or progress indicator. */
  children?: ReactNode;
  /** Accessible label for the whole screen region. Defaults to the title. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Full-page centered error/status screen matching the KrishiHaat Stitch
 * error family (500/504/401/403/404/429/offline/maintenance).
 * Layout-only primitive — callers own data fetching, routing and actions.
 */
export function ErrorScreen({
  code,
  title,
  description,
  illustrationSrc,
  illustrationAlt = "",
  illustration,
  illustrationBadge,
  illustrationRotation = "-rotate-6",
  primaryAction,
  secondaryAction,
  children,
  ariaLabel,
  className,
}: ErrorScreenProps) {
  const hasActions = Boolean(primaryAction || secondaryAction);
  const hasIllustration = Boolean(illustration || illustrationSrc);

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn(
        "flex w-full flex-1 items-center justify-center px-page-margin py-14 lg:py-20",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 text-center">
        {hasIllustration ? (
          <div className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
            <div
              className={cn("absolute inset-2 bg-sage leaf-mask", illustrationRotation)}
              aria-hidden="true"
            />
            {illustration ?? (
              illustrationSrc ? (
                <Image
                  src={illustrationSrc}
                  alt={illustrationAlt}
                  width={256}
                  height={256}
                  className="relative z-10 h-56 w-56 rounded-md border border-border object-cover shadow-[0_8px_24px_-6px_rgba(31,77,58,0.1)] sm:h-64 sm:w-64"
                  priority={false}
                />
              ) : null
            )}
            {illustrationBadge ? (
              <span className="absolute -bottom-1 right-6 z-20">{illustrationBadge}</span>
            ) : null}
          </div>
        ) : null}

        {code ? (
          <p className="inline-flex items-center rounded-full bg-accent-tint px-3.5 py-1 font-label text-label-sm text-on-accent-tint">
            {code}
          </p>
        ) : null}

        <div className="space-y-3">
          <h1 className="text-balance font-headline text-headline-lg-mobile text-on-cream lg:text-headline-lg">
            {title}
          </h1>
          {description ? (
            <p className="mx-auto max-w-md text-pretty font-body text-body-lg text-on-surface-muted">
              {description}
            </p>
          ) : null}
        </div>

        {children}

        {hasActions ? (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {primaryAction}
            {secondaryAction}
          </div>
        ) : null}
      </div>
    </section>
  );
}
