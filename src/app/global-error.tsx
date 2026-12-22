"use client";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorScreen } from "@/components/ui/error-screen";

import "./globals.css";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-cream font-body text-on-surface antialiased">
        <main className="flex flex-1 items-center justify-center">
          <ErrorScreen
            code="Error 500"
            title="Something went wrong on our farm"
            description="We couldn't load KrishiHaat right now. Please try again in a moment."
            illustrationSrc="/images/design/error-500-illustration.webp"
            illustrationAlt="A wilted plant in a tipped pot on a farm table"
            illustrationRotation="-rotate-3"
            primaryAction={
              <Button type="button" onClick={reset}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try again
              </Button>
            }
            secondaryAction={
              <Button href="/" variant="outline">
                Back to Home
              </Button>
            }
          />
        </main>
      </body>
    </html>
  );
}
