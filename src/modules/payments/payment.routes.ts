import { Router } from "express";
import { paymentController } from "./payment.controller";
import { paymentValidation } from "./payment.validation";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";

const router = Router();

// Paystack webhook must be accessible without user authentication.
router.post("/webhook/paystack", paymentController.handlePaystackWebhook);

// Customer payment routes.
router.use(authenticate);

router.post(
  "/:orderId/initialize",
  validate(paymentValidation.initializePayment),
  paymentController.initializePayment
);

router.get(
  "/verify/:reference",
  paymentController.verifyPayment
);

router.get(
  "/order/:orderId",
  paymentController.getPaymentByOrder
);

export default router;