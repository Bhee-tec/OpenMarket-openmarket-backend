import { Request, Response, NextFunction } from "express";
import { productService } from "./product.service";

class ProductController {
  // Get all products
  async getProducts(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const products = await productService.getProducts(req.query);

      res.status(200).json({
        success: true,
        message: "Products retrieved successfully.",
        data: products,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single product
  async getProduct(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const product = await productService.getProduct(req.params.id);

      res.status(200).json({
        success: true,
        message: "Product retrieved successfully.",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  // Create product
  async createProduct(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const product = await productService.createProduct(
        req.user!.id,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Product created successfully.",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update product
  async updateProduct(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const product = await productService.updateProduct(
        req.user!.id,
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Product updated successfully.",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete product
  async deleteProduct(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await productService.deleteProduct(
        req.user!.id,
        req.params.id
      );

      res.status(200).json({
        success: true,
        message: "Product deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const productController = new ProductController();