"use client";

import { useRouter } from "next/navigation";

import { PreorderWidget, type PreorderWidgetBatch } from "@/components/features/batches/preorder-widget";
import { useAuth } from "@/components/providers/auth-provider";
import { createBuyerOrder } from "@/lib/api/buyer";

/**
 * Auth-aware wrapper around the pre-order widget. Unauthenticated users see
 * the login CTA from the widget; authenticated buyers post a pending-payment
 * order to the real API (stock is only decremented after later payment
 * validation by the payment milestone — never here).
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

    await createBuyerOrder(token, {
      batchId: batch.id,
      quantityKg: input.quantityKg,
      delivery: {
        fullName: input.fullName,
        phone: input.phone,
        district: input.district,
        address: input.address,
      },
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
