import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";

class AuthController {
  // ==========================================
  // REGISTER
  // ==========================================

  async register(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await authService.register(req.body);

      res.status(201).json({
        success: true,
        message: "Account created successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // LOGIN
  // ==========================================

  async login(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await authService.login(req.body);

      res.status(200).json({
        success: true,
        message: "Login successful.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // REFRESH TOKEN
  // ==========================================

  async refreshToken(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { refreshToken } = req.body;

      const result = await authService.refreshToken(refreshToken);

      res.status(200).json({
        success: true,
        message: "Token refreshed successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  async logout(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { refreshToken } = req.body;

      await authService.logout(refreshToken);

      res.status(200).json({
        success: true,
        message: "Logged out successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // EMAIL VERIFICATION
  // ==========================================

  async verifyEmail(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { token } = req.body;

      await authService.verifyEmail(token);

      res.status(200).json({
        success: true,
        message: "Email verified successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // RESEND VERIFICATION EMAIL
  // ==========================================

  async resendVerification(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email } = req.body;

      await authService.resendVerification(email);

      res.status(200).json({
        success: true,
        message: "If the account exists, a verification email will be sent.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();