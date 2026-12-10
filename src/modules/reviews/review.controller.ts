import { Request, Response, NextFunction } from "express";
import { reviewService } from "./review.service";

export class ReviewController {
  async createReview(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const review = await reviewService.createReview(
        req.user!.id,
        req.params.productId,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Review submitted successfully",
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProductReviews(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const reviews = await reviewService.getProductReviews(
        req.params.productId,
        req.query
      );

      res.status(200).json({
        success: true,
        data: reviews,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateReview(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const review = await reviewService.updateReview(
        req.user!.id,
        req.params.reviewId,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Review updated successfully",
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteReview(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      await reviewService.deleteReview(
        req.user!.id,
        req.params.reviewId
      );

      res.status(200).json({
        success: true,
        message: "Review deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();