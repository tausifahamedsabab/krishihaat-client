"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PreorderWidget, type PreorderWidgetBatch } from "@/components/features/batches/preorder-widget";
import { useAuth } from "@/components/providers/auth-provider";
import { createBuyerOrder } from "@/lib/api/buyer";

/**
 * Auth-aware wrapper around the pre-order widget. Unauthenticated users see
 * the login CTA from the widget; authenticated buyers post the order and are
 * sent straight to the SSLCommerz checkout returned by the server. Stock is
 * only decremented after the server validates the payment - never here.
 */
export function PreorderSection({ batch }: { batch: PreorderWidgetBatch & { id: string } }) {
  const router = useRouter();
  const { user, getAccessToken } = useAuth();
  async function handleSubmitOrder(input: {
    quantityKg: number;
    fullName: string;
    phone: string;
    district: string;
    address: string;
  }) {
    const token = await getAccessToken();
    if (!token || !user) {
      throw new Error("Please sign in to place an order.");
    }

    const { payment } = await createBuyerOrder(token, {
      batchId: batch.id,
      quantityKg: input.quantityKg,
      delivery: {
        fullName: input.fullName,
        phone: input.phone,
        district: input.district,
        address: input.address,
      },
    });

    // PDF flow: the order and its gateway session are created by one request,
    // so the buyer goes to SSLCommerz immediately.
    if (payment?.gatewayUrl) {
      window.location.assign(payment.gatewayUrl);
      return;
    }

    // Extra feature: a queued stock-out preorder has no payment yet.
    toast.success("Preorder queued", {
      description: "Payment opens once new stock is allocated to your preorder.",
    });
    router.push("/dashboard/user/orders?created=1");
    router.refresh();
  }

  return (
    <PreorderWidget
      batch={batch}
      isAuthenticated={Boolean(user)}
      viewerRole={user?.role ?? null}
      buyerName={user?.name}
      buyerEmail={user?.email}
      onSubmitOrder={user ? handleSubmitOrder : undefined}
    />
  );
}
