import { Router } from "express";
import { categoryController } from "./category.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation";

const router = Router();

// Public routes
router.get("/", categoryController.getCategories);
router.get("/:id", categoryController.getCategory);

// Admin routes
router.post(
  "/",
  authenticate,
  requireRole("ADMIN"),
  validate(createCategorySchema),
  categoryController.createCategory
);

router.patch(
  "/:id",
  authenticate,
  requireRole("ADMIN"),
  validate(updateCategorySchema),
  categoryController.updateCategory
);

router.delete(
  "/:id",
  authenticate,
  requireRole("ADMIN"),
  categoryController.deleteCategory
);

export default router;