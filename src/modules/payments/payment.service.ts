import crypto from "crypto";
import { prisma } from "../../config/database";
import { env } from "../../config/env";
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@prisma/client";
import { paystackProvider } from "./providers/paystack.provider";

export class PaymentService {
  async initializePayment(
    userId: string,
    orderId: string,
    input: { email?: string }
  ) {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        user: true,
        payment: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new Error("This order cannot be paid for");
    }

    if (order.payment?.status === PaymentStatus.SUCCESSFUL) {
      throw new Error("This order has already been paid for");
    }

    const reference = `CMV-${crypto.randomUUID().replace(/-/g, "")}`;

    const email = input.email || order.user.email;

    const payment = await prisma.payment.upsert({
      where: {
        orderId,
      },
      update: {
        reference,
        amount: order.total,
        method: PaymentMethod.PAYSTACK,
        status: PaymentStatus.PENDING,
      },
      create: {
        orderId,
        reference,
        amount: order.total,
        currency: "NGN",
        method: PaymentMethod.PAYSTACK,
        status: PaymentStatus.PENDING,
      },
    });

    const result = await paystackProvider.initialize({
      email,
      amount: Math.round(Number(order.total) * 100),
      reference,
      metadata: {
        orderId: order.id,
        userId,
      },
    });

    return {
      payment,
      authorizationUrl: result.authorization_url,
      accessCode: result.access_code,
      reference: result.reference,
    };
  }

  async verifyPayment(reference: string) {
    const payment = await prisma.payment.findUnique({
      where: { reference },
      include: {
        order: true,
      },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.status === PaymentStatus.SUCCESSFUL) {
      return payment;
    }

    const result = await paystackProvider.verify(reference);

    if (result.status !== "success") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.FAILED,
        },
      });

      throw new Error("Payment was not successful");
    }

    const paidAmount = Number(result.amount) / 100;
    const expectedAmount = Number(payment.amount);

    if (paidAmount !== expectedAmount) {
      throw new Error("Payment amount does not match the order total");
    }

    return prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.SUCCESSFUL,
          providerReference: result.reference,
          paidAt: new Date(),
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: OrderStatus.CONFIRMED,
        },
      });

      return updatedPayment;
    });
  }

  async getPaymentByOrder(userId: string, orderId: string) {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const payment = await prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    return payment;
  }

  async handlePaystackWebhook(
    payload: any,
    signature: string
  ) {
    const secret = env.PAYSTACK_SECRET_KEY;

    if (!secret || !signature) {
      throw new Error("Invalid webhook configuration");
    }

    const expectedSignature = crypto
      .createHmac("sha512", secret)
      .update(JSON.stringify(payload))
      .digest("hex");

    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      throw new Error("Invalid Paystack webhook signature");
    }

    if (payload.event === "charge.success" && payload.data?.reference) {
      await this.verifyPayment(payload.data.reference);
    }
  }
}

export const paymentService = new PaymentService();