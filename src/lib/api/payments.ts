export interface InitiatePaymentResult {
  paymentId: string;
  orderId: string;
  tranId: string;
  amount: number;
  currency: string;
  gatewayUrl: string;
}

export class PaymentApiError extends Error {}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

export async function initiatePayment(token: string, orderId: string): Promise<InitiatePaymentResult> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/payments/initiate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderId }),
    });
  } catch {
    throw new PaymentApiError("Could not reach the payment server. Please try again later.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: InitiatePaymentResult }
    | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new PaymentApiError(payload?.message ?? "Payment could not be initiated.");
  }

  return payload.data;
}
