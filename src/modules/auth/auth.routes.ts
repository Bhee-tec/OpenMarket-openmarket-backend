import { Router } from "express";

import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";
import { validate } from "../../middleware/validate.middleware";
import { authLimiter } from "../../middleware/rate-limit.middleware";

const router = Router();

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// POST /api/auth/register
router.post(
  "/register",
  authLimiter,
  validate(authValidation.register),
  authController.register
);

// POST /api/auth/login
router.post(
  "/login",
  authLimiter,
  validate(authValidation.login),
  authController.login
);

// POST /api/auth/refresh-token
router.post(
  "/refresh-token",
  authLimiter,
  validate(authValidation.refreshToken),
  authController.refreshToken
);

// POST /api/auth/logout
router.post(
  "/logout",
  authController.logout
);

// POST /api/auth/verify-email
router.post(
  "/verify-email",
  validate(authValidation.verifyEmail),
  authController.verifyEmail
);

// POST /api/auth/resend-verification
router.post(
  "/resend-verification",
  authLimiter,
  validate(authValidation.resendVerification),
  authController.resendVerification
);

export default router;