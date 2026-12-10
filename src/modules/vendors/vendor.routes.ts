import { Router } from "express";
import { vendorController } from "./vendor.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { requireRole } from "../../middleware/role.middleware";
import {
  vendorApplicationSchema,
  updateVendorSchema,
} from "./vendor.validation";

const router = Router();

// All vendor routes require authentication.
router.use(authenticate);

// Submit vendor application
router.post(
  "/apply",
  validate(vendorApplicationSchema),
  vendorController.apply
);

// Get vendor profile
router.get(
  "/profile",
  requireRole("VENDOR"),
  vendorController.getProfile
);

// Update vendor profile
router.patch(
  "/profile",
  requireRole("VENDOR"),
  validate(updateVendorSchema),
  vendorController.updateProfile
);

export default router;