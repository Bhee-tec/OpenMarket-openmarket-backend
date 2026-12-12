import { prisma } from "../../config/database";
import { CouponType } from "@prisma/client";

interface CreateCouponInput {
  code: string;
  type: CouponType;
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  startsAt?: Date;
  expiresAt?: Date;
  isActive?: boolean;
}

export class CouponService {
  async createCoupon(input: CreateCouponInput) {
    const code = input.code.trim().toUpperCase();

    const existingCoupon = await prisma.coupon.findUnique({
      where: { code },
    });

    if (existingCoupon) {
      throw new Error("Coupon code already exists");
    }

    if (input.type === CouponType.PERCENTAGE && input.value > 100) {
      throw new Error("Percentage discount cannot exceed 100");
    }

    if (input.value <= 0) {
      throw new Error("Coupon value must be greater than zero");
    }

    if (
      input.startsAt &&
      input.expiresAt &&
      input.expiresAt <= input.startsAt
    ) {
      throw new Error("Expiry date must be after the start date");
    }

    return prisma.coupon.create({
      data: {
        ...input,
        code,
      },
    });
  }

  async getCoupons(query: Record<string, unknown>) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),

      prisma.coupon.count(),
    ]);

    return {
      coupons,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getCouponById(couponId: string) {
    const coupon = await prisma.coupon.findUnique({
      where: { id: couponId },
    });

    if (!coupon) {
      throw new Error("Coupon not found");
    }

    return coupon;
  }

  async updateCoupon(
    couponId: string,
    input: Partial<CreateCouponInput>
  ) {
    const existingCoupon = await this.getCouponById(couponId);

    if (input.code) {
      const code = input.code.trim().toUpperCase();

      const duplicate = await prisma.coupon.findFirst({
        where: {
          code,
          NOT: { id: couponId },
        },
      });

      if (duplicate) {
        throw new Error("Coupon code already exists");
      }

      input.code = code;
    }

    const type = input.type ?? existingCoupon.type;
    const value = input.value ?? Number(existingCoupon.value);

    if (type === CouponType.PERCENTAGE && value > 100) {
      throw new Error("Percentage discount cannot exceed 100");
    }

    if (value <= 0) {
      throw new Error("Coupon value must be greater than zero");
    }

    const startsAt = input.startsAt ?? existingCoupon.startsAt;
    const expiresAt = input.expiresAt ?? existingCoupon.expiresAt;

    if (startsAt && expiresAt && expiresAt <= startsAt) {
      throw new Error("Expiry date must be after the start date");
    }

    return prisma.coupon.update({
      where: { id: couponId },
      data: input,
    });
  }

  async deleteCoupon(couponId: string) {
    await this.getCouponById(couponId);

    return prisma.coupon.delete({
      where: { id: couponId },
    });
  }
}

export const couponService = new CouponService();