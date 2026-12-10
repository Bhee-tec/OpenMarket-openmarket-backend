import { env } from "../../../config/env";

const PAYSTACK_API_URL = "https://api.paystack.co";

interface InitializePaymentInput {
  email: string;
  amount: number;
  reference: string;
  metadata?: Record<string, unknown>;
}

class PaystackProvider {
  private get headers() {
    if (!env.PAYSTACK_SECRET_KEY) {
      throw new Error("Paystack secret key is not configured");
    }

    return {
      Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    };
  }

  async initialize(input: InitializePaymentInput) {
    const response = await fetch(
      `${PAYSTACK_API_URL}/transaction/initialize`,
      {
        method: "POST",
        headers: this.headers,
        body: JSON.stringify(input),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status) {
      throw new Error(
        result.message || "Unable to initialize Paystack payment"
      );
    }

    return result.data;
  }

  async verify(reference: string) {
    const response = await fetch(
      `${PAYSTACK_API_URL}/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: this.headers,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status) {
      throw new Error(
        result.message || "Unable to verify Paystack payment"
      );
    }

    return result.data;
  }
}

export const paystackProvider = new PaystackProvider();