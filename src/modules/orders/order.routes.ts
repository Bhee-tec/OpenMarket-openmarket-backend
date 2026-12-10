import { Router } from "express";
import { orderController } from "./order.controller";
import { orderValidation } from "./order.validation";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  validate(orderValidation.createOrder),
  orderController.createOrder
);

router.get("/", orderController.getMyOrders);

router.get("/:orderId", orderController.getOrderById);

router.patch("/:orderId/cancel", orderController.cancelOrder);

export default router;