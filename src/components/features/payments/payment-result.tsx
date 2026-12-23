"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert, Clock3, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PaymentResultKind = "success" | "failed" | "cancelled" | "refund_pending" | "invalid";

const RESULT_COPY: Record<
  PaymentResultKind,
  { title: string; message: string; icon: typeof CheckCircle2; toneClass: string }
> = {
  success: {
    title: "Your pre-order is confirmed",
    message: "Payment received and validated by SSLCommerz. Your harvest is reserved — track it any time in My Orders.",
    icon: CheckCircle2,
    toneClass: "bg-sage text-primary",
  },
  failed: {
    title: "We couldn't complete your payment",
    message: "No charge was confirmed for this order. You can try paying again from My Orders.",
    icon: CircleAlert,
    toneClass: "bg-danger-tint text-danger",
  },
  cancelled: {
    title: "You cancelled the checkout",
    message: "Your order is still saved as pending payment. Return whenever you are ready to complete it.",
    icon: XCircle,
    toneClass: "bg-neutral-tint text-on-neutral-tint",
  },
  refund_pending: {
    title: "Payment received — refund pending",
    message: "Your payment was validated, but this harvest batch no longer has enough stock. Your order has been cancelled and the valid payment is preserved for refund processing.",
    icon: Clock3,
    toneClass: "bg-accent-tint text-on-accent-tint",
  },
  invalid: {
    title: "We couldn't verify this payment",
    message: "The payment result could not be verified. If money left your account, please check My Orders or contact support with your transaction ID.",
    icon: CircleAlert,
    toneClass: "bg-danger-tint text-danger",
  },
};

const KNOWN_STATUSES = ["success", "failed", "cancelled", "refund_pending", "invalid"] as const;

function resolveKind(status: string | null, baseKind: PaymentResultKind): PaymentResultKind {
  return status && (KNOWN_STATUSES as readonly string[]).includes(status)
    ? (status as PaymentResultKind)
    : baseKind;
}

function PaymentResultContent({ baseKind }: { baseKind: PaymentResultKind }) {
  const searchParams = useSearchParams();
  const kind = resolveKind(searchParams.get("status"), baseKind);
  const copy = RESULT_COPY[kind];
  const Icon = copy.icon;
  const tranId = searchParams.get("tranId");

  return (
    <section className="container py-14">
      <Card className="mx-auto max-w-2xl">
        <CardContent className="py-10 text-center">
          <span className={cn("mx-auto flex h-16 w-16 items-center justify-center rounded-full", copy.toneClass)}>
            <Icon className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-headline-lg font-semibold text-on-surface">{copy.title}</h1>
          <p className="mx-auto mt-3 max-w-md text-body-lg text-on-surface-muted">{copy.message}</p>
          {tranId ? (
            <p className="mt-4 text-label-md text-on-surface-muted">
              Transaction ID: <span className="break-all font-mono font-semibold text-on-surface">{tranId}</span>
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/dashboard/user/orders">View My Orders</Button>
            <Button href="/batches" variant="outline">
              Browse Harvests
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

/**
 * Shared payment result view. `baseKind` is the outcome implied by the route
 * (/payment/success, /payment/fail, /payment/cancel); a `?status=` query value
 * from the server (refund_pending, invalid, …) takes precedence.
 */
export function PaymentResultPage({ baseKind }: { baseKind: PaymentResultKind }) {
  return (
    <Suspense fallback={null}>
      <PaymentResultContent baseKind={baseKind} />
    </Suspense>
  );
}
