import { Router } from "express";
import { cartController } from "./cart.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
  addCartItemSchema,
  updateCartItemSchema,
} from "./cart.validation";

const router = Router();

// All cart routes require authentication.
router.use(authenticate);

// Get cart
router.get("/", cartController.getCart);

// Add product
router.post(
  "/items",
  validate(addCartItemSchema),
  cartController.addItem
);

// Update quantity
router.patch(
  "/items/:itemId",
  validate(updateCartItemSchema),
  cartController.updateItem
);

// Remove product
router.delete("/items/:itemId", cartController.removeItem);

// Clear cart
router.delete("/", cartController.clearCart);

export default router;