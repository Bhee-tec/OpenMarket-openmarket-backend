import { prisma } from "../../config/database";

interface ReviewInput {
  rating: number;
  comment?: string;
}

export class ReviewService {
  async createReview(
    userId: string,
    productId: string,
    input: ReviewInput
  ) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== "ACTIVE") {
      throw new Error("Product not found");
    }

    const existingReview = await prisma.review.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (existingReview) {
      throw new Error("You have already reviewed this product");
    }

    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId,
          status: "DELIVERED",
        },
      },
    });

    if (!hasPurchased) {
      throw new Error("You can only review products you have purchased and received");
    }

    return prisma.review.create({
      data: {
        userId,
        productId,
        rating: input.rating,
        comment: input.comment,
      },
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

  async getProductReviews(
    productId: string,
    query: Record<string, unknown>
  ) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const [reviews, total, average] = await Promise.all([
      prisma.review.findMany({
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
        take: limit,
      }),

      prisma.review.count({
        where: { productId },
      }),

      prisma.review.aggregate({
        where: { productId },
        _avg: {
          rating: true,
        },
      }),
    ]);

    return {
      reviews,
      averageRating: average._avg.rating ?? 0,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateReview(
    userId: string,
    reviewId: string,
    input: Partial<ReviewInput>
  ) {
    const review = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId,
      },
    });

    if (!review) {
      throw new Error("Review not found");
    }

    return prisma.review.update({
      where: { id: reviewId },
      data: {
        ...(input.rating !== undefined && {
          rating: input.rating,
        }),
        ...(input.comment !== undefined && {
          comment: input.comment,
        }),
      },
    });
  }

  async deleteReview(userId: string, reviewId: string) {
    const review = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId,
      },
    });

    if (!review) {
      throw new Error("Review not found");
    }

    await prisma.review.delete({
      where: { id: reviewId },
    });

    return { message: "Review deleted successfully" };
  }
}

export const reviewService = new ReviewService();