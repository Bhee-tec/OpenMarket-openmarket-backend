import { prisma } from "../../config/database";

class AuthRepository {
  // ==========================================
  // FIND USER BY EMAIL
  // ==========================================

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: {
        email: email.toLowerCase().trim(),
      },
    });
  }

  // ==========================================
  // FIND USER BY ID
  // ==========================================

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  // ==========================================
  // FIND USER BY PHONE
  // ==========================================

  async findByPhone(phone: string) {
    return prisma.user.findUnique({
      where: { phone },
    });
  }

  // ==========================================
  // CREATE USER
  // ==========================================

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    return prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase().trim(),
        password: data.password,
        phone: data.phone,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        isVerified: true,
        createdAt: true,
      },
    });
  }

  // ==========================================
  // VERIFY USER EMAIL
  // ==========================================

  async verifyEmail(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        isVerified: true,
      },
      select: {
        id: true,
        email: true,
        isVerified: true,
      },
    });
  }

  // ==========================================
  // UPDATE PASSWORD
  // ==========================================

  async updatePassword(userId: string, password: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { password },
    });
  }

  // ==========================================
  // UPDATE USER STATUS
  // ==========================================

  async updateStatus(userId: string, status: "ACTIVE" | "INACTIVE" | "SUSPENDED") {
    return prisma.user.update({
      where: { id: userId },
      data: { status },
    });
  }
}

export const authRepository = new AuthRepository();