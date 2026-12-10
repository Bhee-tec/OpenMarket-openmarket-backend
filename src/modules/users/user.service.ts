import bcrypt from "bcryptjs";
import { prisma } from "../../config/database";
import { UserStatus } from "@prisma/client";

class UserService {
  // ==========================================
  // GET PROFILE
  // ==========================================

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        status: true,
        isVerified: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error("User not found.");
    }

    return user;
  }

  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  async updateProfile(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      phone?: string | null;
      avatar?: string | null;
    }
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found.");
    }

    if (data.phone && data.phone !== user.phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone: data.phone },
      });

      if (existingPhone) {
        throw new Error("This phone number is already in use.");
      }
    }

    return prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.firstName !== undefined && {
          firstName: data.firstName,
        }),

        ...(data.lastName !== undefined && {
          lastName: data.lastName,
        }),

        ...(data.phone !== undefined && {
          phone: data.phone,
        }),

        ...(data.avatar !== undefined && {
          avatar: data.avatar,
        }),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        updatedAt: true,
      },
    });
  }

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  async changePassword(
    userId: string,
    data: {
      currentPassword: string;
      newPassword: string;
    }
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found.");
    }

    const passwordMatch = await bcrypt.compare(
      data.currentPassword,
      user.password
    );

    if (!passwordMatch) {
      throw new Error("Current password is incorrect.");
    }

    if (data.currentPassword === data.newPassword) {
      throw new Error(
        "New password must be different from current password."
      );
    }

    const hashedPassword = await bcrypt.hash(
      data.newPassword,
      12
    );

    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });

    return true;
  }

  // ==========================================
  // DELETE ACCOUNT
  // ==========================================

  async deleteAccount(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found.");
    }

    if (user.role === "ADMIN") {
      throw new Error("Administrator accounts cannot be deleted here.");
    }

    // Prevent account deletion while active orders exist.
    const activeOrders = await prisma.order.count({
      where: {
        userId,
        status: {
          in: [
            "PENDING",
            "CONFIRMED",
            "PROCESSING",
            "SHIPPED",
          ],
        },
      },
    });

    if (activeOrders > 0) {
      throw new Error(
        "You cannot delete your account while you have active orders."
      );
    }

    // Deactivate rather than physically deleting records.
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: UserStatus.INACTIVE,
      },
    });

    return true;
  }
}

export const userService = new UserService();