import { Request, Response, NextFunction } from "express";
import { paymentService } from "./payment.service";

export class PaymentController {
  async initializePayment(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const payment = await paymentService.initializePayment(
        req.user!.id,
        req.params.orderId,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Payment initialized successfully",
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyPayment(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const payment = await paymentService.verifyPayment(
        req.params.reference
      );

      res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPaymentByOrder(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const payment = await paymentService.getPaymentByOrder(
        req.user!.id,
        req.params.orderId
      );

      res.status(200).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  }

  async handlePaystackWebhook(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      await paymentService.handlePaystackWebhook(
        req.body,
        req.headers["x-paystack-signature"] as string
      );

      res.status(200).json({
        success: true,
        message: "Webhook processed",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const paymentController = new PaymentController();