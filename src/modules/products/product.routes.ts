import { Router } from "express";
import { productController } from "./product.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { requireRole } from "../../middleware/role.middleware";
import {
  createProductSchema,
  updateProductSchema,
} from "./product.validation";

const router = Router();

// Public routes
router.get("/", productController.getProducts);
router.get("/:id", productController.getProduct);

// Vendor routes
router.post(
  "/",
  authenticate,
  requireRole("VENDOR"),
  validate(createProductSchema),
  productController.createProduct
);

router.patch(
  "/:id",
  authenticate,
  requireRole("VENDOR"),
  validate(updateProductSchema),
  productController.updateProduct
);

router.delete(
  "/:id",
  authenticate,
  requireRole("VENDOR"),
  productController.deleteProduct
);

export default router;