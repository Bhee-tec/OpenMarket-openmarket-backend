import { Request, Response, NextFunction } from "express";
import { userService } from "./user.service";

class UserController {
  // ==========================================
  // GET PROFILE
  // ==========================================

  async getProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = await userService.getProfile(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Profile retrieved successfully.",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = await userService.updateProfile(
        req.user!.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  async changePassword(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await userService.changePassword(
        req.user!.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Password changed successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // DELETE ACCOUNT
  // ==========================================

  async deleteAccount(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await userService.deleteAccount(req.user!.id);

      res.status(200).json({
        success: true,
        message: "Account deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();