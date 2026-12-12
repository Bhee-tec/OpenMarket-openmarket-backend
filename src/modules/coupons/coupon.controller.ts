import { Request, Response, NextFunction } from "express";
import { couponService } from "./coupon.service";

export class CouponController {
  async createCoupon(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const coupon = await couponService.createCoupon(req.body);

      res.status(201).json({
        success: true,
        message: "Coupon created successfully",
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCoupons(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const coupons = await couponService.getCoupons(req.query);

      res.status(200).json({
        success: true,
        data: coupons,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCouponById(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const coupon = await couponService.getCouponById(
        req.params.couponId
      );

      res.status(200).json({
        success: true,
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateCoupon(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const coupon = await couponService.updateCoupon(
        req.params.couponId,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Coupon updated successfully",
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteCoupon(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      await couponService.deleteCoupon(req.params.couponId);

      res.status(200).json({
        success: true,
        message: "Coupon deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const couponController = new CouponController();