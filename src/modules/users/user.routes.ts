import { Router } from "express";
import { userController } from "./user.controller";
import { validate } from "../../middleware/validate.middleware";
import { authenticate } from "../../middleware/auth.middleware";
import {
  updateProfileSchema,
  changePasswordSchema,
} from "./user.validation";

const router = Router();

// All user routes require authentication.
router.use(authenticate);

// Get current user's profile
router.get("/profile", userController.getProfile);

// Update profile
router.patch(
  "/profile",
  validate(updateProfileSchema),
  userController.updateProfile
);

// Change password
router.patch(
  "/change-password",
  validate(changePasswordSchema),
  userController.changePassword
);

// Delete account
router.delete("/account", userController.deleteAccount);

export default router;