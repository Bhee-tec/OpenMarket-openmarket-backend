import { Request, Response, NextFunction } from "express";
import { cartService } from "./cart.service";

class CartController {
  // Get user's cart
  async getCart(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const cart = await cartService.getCart(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Cart retrieved successfully.",
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  // Add product to cart
  async addItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const cart = await cartService.addItem(
        req.user!.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Product added to cart.",
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update cart item quantity
  async updateItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const cart = await cartService.updateItem(
        req.user!.id,
        req.params.itemId,
        req.body.quantity
      );

      res.status(200).json({
        success: true,
        message: "Cart item updated successfully.",
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove item from cart
  async removeItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const cart = await cartService.removeItem(
        req.user!.id,
        req.params.itemId
      );

      res.status(200).json({
        success: true,
        message: "Product removed from cart.",
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  // Clear entire cart
  async clearCart(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await cartService.clearCart(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Cart cleared successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const cartController = new CartController();