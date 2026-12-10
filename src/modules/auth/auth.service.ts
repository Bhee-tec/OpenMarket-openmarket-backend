import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import { prisma } from "../../config/database";
import { redis } from "../../config/redis";
import { env } from "../../config/env";

import { UserRole, UserStatus } from "@prisma/client";
import { emailService } from "../../services/email.service";

class AuthService {
  // ==========================================
  // TOKEN GENERATION
  // ==========================================

  private generateAccessToken(userId: string, role: UserRole): string {
    return jwt.sign(
      { sub: userId, role, type: "access" },
      env.JWT_ACCESS_SECRET,
      { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );
  }

  private generateRefreshToken(userId: string): string {
    const jti = crypto.randomUUID();

    const token = jwt.sign(
      { sub: userId, jti, type: "refresh" },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );

    return token;
  }

  private async storeRefreshToken(token: string, userId: string): Promise<void> {
    const decoded = jwt.decode(token) as jwt.JwtPayload;

    if (!decoded.exp || !decoded.jti) {
      throw new Error("Invalid refresh token configuration.");
    }

    const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);

    await redis.set(
      `refresh:${decoded.jti}`,
      userId,
      "EX",
      expiresIn
    );
  }

  private async generateAuthResponse(user: {
    id: string;
    role: UserRole;
    email: string;
    firstName: string;
    lastName: string;
    isVerified: boolean;
  }) {
    const accessToken = this.generateAccessToken(user.id, user.role);

    const refreshToken = this.generateRefreshToken(user.id);

    await this.storeRefreshToken(refreshToken, user.id);

    return {
      user,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  // ==========================================
  // REGISTER
  // ==========================================

  async register(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    const email = data.email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error("An account with this email already exists.");
    }

    if (data.phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone: data.phone },
      });

      if (existingPhone) {
        throw new Error("This phone number is already registered.");
      }
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email,
        password: hashedPassword,
        phone: data.phone,
        role: UserRole.CUSTOMER,
        status: UserStatus.ACTIVE,
        isVerified: false,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        isVerified: true,
      },
    });

    // Generate email verification token.
    const verificationToken = crypto.randomBytes(32).toString("hex");

    await redis.set(
      `email-verification:${verificationToken}`,
      user.id,
      "EX",
      60 * 60
    );

    // Send verification email.
    await emailService.sendVerificationEmail(
      user.email,
      verificationToken
    );

    return {
      ...user,
      message: "Account created. Please verify your email.",
    };
  }

  // ==========================================
  // LOGIN
  // ==========================================

  async login(data: {
    email: string;
    password: string;
  }) {
    const email = data.email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error("Invalid email or password.");
    }

    const passwordMatch = await bcrypt.compare(
      data.password,
      user.password
    );

    if (!passwordMatch) {
      throw new Error("Invalid email or password.");
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new Error("Your account is not currently active.");
    }

    if (!user.isVerified) {
      throw new Error("Please verify your email before logging in.");
    }

    return this.generateAuthResponse({
      id: user.id,
      role: user.role,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isVerified: user.isVerified,
    });
  }

  // ==========================================
  // REFRESH TOKEN
  // ==========================================

  async refreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new Error("Refresh token is required.");
    }

    let decoded: jwt.JwtPayload;

    try {
      const payload = jwt.verify(
        refreshToken,
        env.JWT_REFRESH_SECRET
      );

      if (typeof payload === "string") {
        throw new Error("Invalid refresh token.");
      }

      decoded = payload;
    } catch {
      throw new Error("Invalid or expired refresh token.");
    }

    if (
      decoded.type !== "refresh" ||
      !decoded.sub ||
      !decoded.jti
    ) {
      throw new Error("Invalid refresh token.");
    }

    const storedUserId = await redis.get(
      `refresh:${decoded.jti}`
    );

    if (!storedUserId || storedUserId !== decoded.sub) {
      throw new Error("Refresh token has expired or been revoked.");
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        isVerified: true,
      },
    });

    if (
      !user ||
      user.status !== UserStatus.ACTIVE ||
      !user.isVerified
    ) {
      await redis.del(`refresh:${decoded.jti}`);

      throw new Error("Account is unavailable.");
    }

    // Invalidate old refresh token.
    await redis.del(`refresh:${decoded.jti}`);

    // Generate new token pair.
    return this.generateAuthResponse(user);
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  async logout(refreshToken: string) {
    if (!refreshToken) {
      return;
    }

    try {
      const decoded = jwt.verify(
        refreshToken,
        env.JWT_REFRESH_SECRET
      ) as jwt.JwtPayload;

      if (decoded.jti) {
        await redis.del(`refresh:${decoded.jti}`);
      }
    } catch {
      // Invalid or expired tokens require no further action.
    }
  }

  // ==========================================
  // VERIFY EMAIL
  // ==========================================

  async verifyEmail(token: string) {
    if (!token) {
      throw new Error("Verification token is required.");
    }

    const userId = await redis.get(
      `email-verification:${token}`
    );

    if (!userId) {
      throw new Error("Invalid or expired verification token.");
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        isVerified: true,
      },
    });

    await redis.del(`email-verification:${token}`);

    return true;
  }

  // ==========================================
  // RESEND VERIFICATION EMAIL
  // ==========================================

  async resendVerification(email: string) {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.isVerified) {
      return;
    }

    if (user.status !== UserStatus.ACTIVE) {
      return;
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");

    await redis.set(
      `email-verification:${verificationToken}`,
      user.id,
      "EX",
      60 * 60
    );

    await emailService.sendVerificationEmail(
      user.email,
      verificationToken
    );
  }
}

export const authService = new AuthService();