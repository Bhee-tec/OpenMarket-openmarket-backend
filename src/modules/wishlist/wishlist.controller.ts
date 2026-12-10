import { Request, Response, NextFunction } from "express";
import { wishlistService } from "./wishlist.service";

class WishlistController {
  // Get wishlist
  async getWishlist(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const wishlist = await wishlistService.getWishlist(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Wishlist retrieved successfully.",
        data: wishlist,
      });
    } catch (error) {
      next(error);
    }
  }

  // Add product to wishlist
  async addItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const wishlist = await wishlistService.addItem(
        req.user!.id,
        req.body.productId
      );

      res.status(200).json({
        success: true,
        message: "Product added to wishlist.",
        data: wishlist,
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove product from wishlist
  async removeItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const wishlist = await wishlistService.removeItem(
        req.user!.id,
        req.params.productId
      );

      res.status(200).json({
        success: true,
        message: "Product removed from wishlist.",
        data: wishlist,
      });
    } catch (error) {
      next(error);
    }
  }

  // Clear wishlist
  async clearWishlist(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await wishlistService.clearWishlist(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Wishlist cleared successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const wishlistController = new WishlistController();