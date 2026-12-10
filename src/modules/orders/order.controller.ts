import { Request, Response, NextFunction } from "express";
import { orderService } from "./order.service";

export class OrderController {
  async createOrder(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const order = await orderService.createOrder(
        req.user!.id,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Order created successfully",
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyOrders(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const orders = await orderService.getMyOrders(
        req.user!.id,
        req.query
      );

      res.status(200).json({
        success: true,
        data: orders,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const order = await orderService.getOrderById(
        req.user!.id,
        req.params.orderId
      );

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelOrder(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const order = await orderService.cancelOrder(
        req.user!.id,
        req.params.orderId
      );

      res.status(200).json({
        success: true,
        message: "Order cancelled successfully",
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const orderController = new OrderController();