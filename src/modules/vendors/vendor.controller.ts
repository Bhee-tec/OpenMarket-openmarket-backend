import { Request, Response, NextFunction } from "express";
import { vendorService } from "./vendor.service";

class VendorController {
  // Get vendor profile
  async getProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vendor = await vendorService.getProfile(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Vendor profile retrieved successfully.",
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  // Apply to become a vendor
  async apply(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vendor = await vendorService.apply(
        req.user!.id,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Vendor application submitted successfully.",
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update vendor profile
  async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vendor = await vendorService.updateProfile(
        req.user!.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Vendor profile updated successfully.",
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const vendorController = new VendorController();