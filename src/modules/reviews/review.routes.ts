import { Router } from "express";
import { reviewController } from "./review.controller";
import { reviewValidation } from "./review.validation";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";

const router = Router();

// Public route
router.get(
  "/product/:productId",
  reviewController.getProductReviews
);

// Authenticated customer routes
router.post(
  "/product/:productId",
  authenticate,
  validate(reviewValidation.createReview),
  reviewController.createReview
);

router.patch(
  "/:reviewId",
  authenticate,
  validate(reviewValidation.updateReview),
  reviewController.updateReview
);

router.delete(
  "/:reviewId",
  authenticate,
  reviewController.deleteReview
);

export default router;