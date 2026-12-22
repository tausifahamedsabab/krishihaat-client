import { ApiRequestError, requestJson } from "@/lib/api/http";

export interface InitiatePaymentResult {
  paymentId: string;
  orderId: string;
  tranId: string;
  amount: number;
  currency: string;
  gatewayUrl: string;
}

export class PaymentApiError extends ApiRequestError {
  constructor(message: string, status = 0, code?: string, retryAfterSeconds?: number) {
    super(message, { status, code, retryAfterSeconds });
    this.name = "PaymentApiError";
  }
}

export async function initiatePayment(token: string, orderId: string): Promise<InitiatePaymentResult> {
  try {
    const payload = await requestJson<{ data?: InitiatePaymentResult }>(
      "/api/payments/initiate",
      {
        method: "POST",
        token,
        body: JSON.stringify({ orderId }),
      },
    );
    if (!payload?.data) {
      throw new PaymentApiError("Payment could not be initiated.", 500);
    }
    return payload.data;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw new PaymentApiError(error.message, error.status, error.code, error.retryAfterSeconds);
    }
    throw error;
  }
}
