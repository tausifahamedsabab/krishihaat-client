"use client";

import { useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorScreen } from "@/components/ui/error-screen";
import { ErrorState } from "@/components/ui/error-state";
import { FormAlert } from "@/components/ui/form-alert";
import { RetryCountdown } from "@/components/ui/retry-countdown";
import { useToast } from "@/components/ui/toast";

export function ErrorPreviewClient() {
  const { toast } = useToast();
  const [retrySeconds, setRetrySeconds] = useState<number | undefined>(48);
  const [retryEnabled, setRetryEnabled] = useState(false);

  return (
    <div className="container space-y-16 py-10">
      <div>
        <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Dev only</p>
        <h1 className="mt-2 font-display text-display-lg-mobile font-semibold text-on-surface">Error state preview</h1>
        <p className="mt-2 text-body-md text-on-surface-muted">Uses actual application components. Not available in production.</p>
      </div>

      <ErrorScreen code="Error 404" title="This field is empty" description="The page you are looking for has not sprouted here — it may have moved, sold out, or never been planted." illustrationSrc="/images/design/scarecrow-illustration.webp" illustrationAlt="Illustration of a scarecrow keeping watch over a harvested field" primaryAction={<Button href="/">Back to Home</Button>} secondaryAction={<Button href="/batches" variant="outline">Browse Harvests</Button>} />

      <ErrorScreen code="Error 401" title="Please log in to continue" description="Sign in to your KrishiHaat account to view this page and manage your harvest pre-orders." illustrationSrc="/images/design/error-401-illustration.webp" illustrationAlt="An open wooden farm gate with a woven harvest basket resting on the ground" primaryAction={<Button href="/login">Sign in</Button>} secondaryAction={<Button href="/register" variant="outline">Create account</Button>} />

      <ErrorScreen code="Error 403" title="This gate is for someone else" description="Your account doesn't have access to this page." illustrationSrc="/images/design/error-403-illustration.webp" illustrationAlt="A locked wooden farm gate with a key hanging nearby" primaryAction={<Button href="/dashboard/user">Go to my dashboard</Button>} secondaryAction={<Button href="/" variant="outline">Back to Home</Button>} />

      <ErrorScreen
        code="Error 429"
        title="The bees need a breather"
        description="Too many requests. Please wait before trying again."
        illustrationSrc="/images/design/error-429-illustration.webp"
        illustrationAlt="A busy golden beehive hanging from a tree branch with honeybees"
        primaryAction={
          <Button type="button" disabled={!retryEnabled} onClick={() => { setRetrySeconds(48); setRetryEnabled(false); }}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        }
        secondaryAction={<Button href="/" variant="outline">Back to Home</Button>}
      >
        <RetryCountdown seconds={retrySeconds} onElapsed={() => setRetryEnabled(true)} />
        {!retrySeconds ? <p className="text-body-sm text-on-surface-muted">No retry time was provided by the server.</p> : null}
      </ErrorScreen>

      <ErrorScreen code="Error 500" title="Something went wrong on our farm" description="We couldn't load this right now. Please try again in a moment." illustrationSrc="/images/design/error-500-illustration.webp" illustrationAlt="A wilted plant in a tipped pot on a farm table" primaryAction={<Button type="button" onClick={() => window.location.reload()}><RefreshCw className="h-4 w-4" aria-hidden="true" />Try again</Button>} secondaryAction={<Button href="/" variant="outline">Back to Home</Button>} />

      <ErrorScreen code="Error 502 / 504" title="The harvest is taking a bit longer" description="We couldn't reach the server. Your data is safe." illustrationSrc="/images/design/server-timeout-illustration.webp" illustrationAlt="A farmer waiting patiently beside an empty well with a wooden bucket" primaryAction={<Button type="button" onClick={() => window.location.reload()}><RefreshCw className="h-4 w-4" aria-hidden="true" />Retry</Button>} secondaryAction={<Button href="/" variant="outline">Back to Home</Button>} />

      <ErrorScreen code="Offline" title="You're offline" description="Check your internet connection. We'll reconnect automatically." illustrationSrc="/images/design/offline-illustration.webp" illustrationAlt="A glowing village lantern beside a harvest basket in the evening dark" illustrationBadge={<span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-tint text-on-accent-tint shadow-card"><WifiOff className="h-5 w-5" aria-hidden="true" /></span>} primaryAction={<Button type="button" onClick={() => window.location.reload()}>Try reconnecting</Button>} secondaryAction={<Button href="/" variant="outline">Back to Home</Button>} />

      <ErrorScreen code="Maintenance" title="We're preparing the next harvest" description="KrishiHaat is under maintenance. We'll be back shortly." illustrationSrc="/images/design/maintenance-illustration.webp" illustrationAlt="A farmer planting and watering fresh green seedlings with a watering can" primaryAction={<Button type="button" onClick={() => window.location.reload()}>Check again</Button>} secondaryAction={<Button href="/" variant="outline">Back to Home</Button>} />

      <div className="space-y-4">
        <h2 className="font-headline text-headline-md text-on-surface">Inline error</h2>
        <ErrorState title="Couldn't load harvest batches" message="We had trouble reaching the farm listings. Please give it another try." onRetry={() => {}} />
      </div>

      <div className="space-y-4">
        <h2 className="font-headline text-headline-md text-on-surface">Form alert</h2>
        <FormAlert variant="error" title="Couldn't save your order" description="Please check the highlighted fields and try again." items={["Delivery district is required.", "Phone number is invalid."]} />
        <FormAlert variant="warning" title="Only 12 kg remaining" description="Your basket quantity was adjusted to match available stock." />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="destructive" onClick={() => toast({ variant: "error", title: "Couldn't save your order", description: "Please check your delivery district and try again." })}>Show error toast</Button>
        <Button type="button" onClick={() => toast({ variant: "warning", title: "Only 12 kg remaining", description: "Your basket quantity was adjusted to match available stock." })}>Show warning toast</Button>
        <Button type="button" variant="outline" onClick={() => { setRetrySeconds(undefined); setRetryEnabled(false); }}>Clear 429 retry info</Button>
        <Button type="button" variant="outline" onClick={() => { setRetrySeconds(48); setRetryEnabled(false); }}>Reset 429 countdown</Button>
      </div>
    </div>
  );
}
