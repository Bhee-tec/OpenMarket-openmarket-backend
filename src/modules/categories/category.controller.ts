import { Request, Response, NextFunction } from "express";
import { categoryService } from "./category.service";

class CategoryController {
  // Get all categories
  async getCategories(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const categories = await categoryService.getCategories();

      res.status(200).json({
        success: true,
        message: "Categories retrieved successfully.",
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single category
  async getCategory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const category = await categoryService.getCategory(
        req.params.id
      );

      res.status(200).json({
        success: true,
        message: "Category retrieved successfully.",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // Create category
  async createCategory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const category = await categoryService.createCategory(
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Category created successfully.",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update category
  async updateCategory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const category = await categoryService.updateCategory(
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Category updated successfully.",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete category
  async deleteCategory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await categoryService.deleteCategory(req.params.id);

      res.status(200).json({
        success: true,
        message: "Category deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const categoryController = new CategoryController();