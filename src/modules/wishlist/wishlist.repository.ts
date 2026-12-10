import { prisma } from "../../config/database";

export class WishlistRepository {
  async findByUser(userId: string) {
    return prisma.wishlistItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            vendor: {
              select: {
                id: true,
                businessName: true,
                slug: true,
              },
            },
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findByUserAndProduct(userId: string, productId: string) {
    return prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });
  }

  async create(userId: string, productId: string) {
    return prisma.wishlistItem.create({
      data: {
        userId,
        productId,
      },
    });
  }

  async remove(userId: string, productId: string) {
    return prisma.wishlistItem.deleteMany({
      where: {
        userId,
        productId,
      },
    });
  }

  async clear(userId: string) {
    return prisma.wishlistItem.deleteMany({
      where: { userId },
    });
  }
}

export const wishlistRepository = new WishlistRepository();