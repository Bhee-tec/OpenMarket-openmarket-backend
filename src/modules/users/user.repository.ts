import { prisma } from "../../config/database";

class UserRepository {
  // Find user by ID
  async findById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
    });
  }

  // Find user by email
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  // Find user by phone
  async findByPhone(phone: string) {
    return prisma.user.findUnique({
      where: { phone },
    });
  }

  // Get public profile
  async getProfile(userId: string) {
    return prisma.user.findUnique({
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
  }

  // Update user
  async update(userId: string, data: Record<string, unknown>) {
    return prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  // Deactivate account
  async deactivate(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        status: "INACTIVE",
      },
    });
  }

  // Count active orders
  async countActiveOrders(userId: string) {
    return prisma.order.count({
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
  }
}

export const userRepository = new UserRepository();