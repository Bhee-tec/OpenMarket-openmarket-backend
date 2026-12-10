import { prisma } from "../../config/database";

export class ReviewRepository {
  async create(data: {
    userId: string;
    productId: string;
    rating: number;
    comment?: string;
  }) {
    return prisma.review.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });
  }

  async findById(reviewId: string) {
    return prisma.review.findUnique({
      where: { id: reviewId },
      include: {
        user: true,
        product: true,
      },
    });
  }

  async findByUserAndProduct(userId: string, productId: string) {
    return prisma.review.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });
  }

  async findByProduct(productId: string, skip = 0, take = 10) {
    return prisma.review.findMany({
      where: { productId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    });
  }

  async countByProduct(productId: string) {
    return prisma.review.count({
      where: { productId },
    });
  }

  async update(reviewId: string, data: {
    rating?: number;
    comment?: string;
  }) {
    return prisma.review.update({
      where: { id: reviewId },
      data,
    });
  }

  async delete(reviewId: string) {
    return prisma.review.delete({
      where: { id: reviewId },
    });
  }
}

export const reviewRepository = new ReviewRepository();