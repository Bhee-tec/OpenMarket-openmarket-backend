import { prisma } from "../../config/database";
import { Prisma } from "@prisma/client";

export class CouponRepository {
  async create(data: Prisma.CouponCreateInput) {
    return prisma.coupon.create({
      data,
    });
  }

  async findById(couponId: string) {
    return prisma.coupon.findUnique({
      where: { id: couponId },
    });
  }

  async findByCode(code: string) {
    return prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });
  }

  async findAll(skip = 0, take = 10) {
    return prisma.coupon.findMany({
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    });
  }

  async count() {
    return prisma.coupon.count();
  }

  async update(
    couponId: string,
    data: Prisma.CouponUpdateInput
  ) {
    return prisma.coupon.update({
      where: { id: couponId },
      data,
    });
  }

  async delete(couponId: string) {
    return prisma.coupon.delete({
      where: { id: couponId },
    });
  }
}

export const couponRepository = new CouponRepository();