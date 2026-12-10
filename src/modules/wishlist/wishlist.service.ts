import { prisma } from "../../config/database";
import { ProductStatus } from "@prisma/client";

class WishlistService {
  // ==========================================
  // GET WISHLIST
  // ==========================================

  async getWishlist(userId: string) {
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
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // ==========================================
  // ADD ITEM
  // ==========================================

  async addItem(userId: string, productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== ProductStatus.ACTIVE) {
      throw new Error("Product is unavailable.");
    }

    const existingItem = await prisma.wishlistItem.findFirst({
      where: {
        userId,
        productId,
      },
    });

    if (existingItem) {
      throw new Error("Product is already in your wishlist.");
    }

    await prisma.wishlistItem.create({
      data: {
        userId,
        productId,
      },
    });

    return this.getWishlist(userId);
  }

  // ==========================================
  // REMOVE ITEM
  // ==========================================

  async removeItem(userId: string, productId: string) {
    const item = await prisma.wishlistItem.findFirst({
      where: {
        userId,
        productId,
      },
    });

    if (!item) {
      throw new Error("Wishlist item not found.");
    }

    await prisma.wishlistItem.delete({
      where: {
        id: item.id,
      },
    });

    return this.getWishlist(userId);
  }

  // ==========================================
  // CLEAR WISHLIST
  // ==========================================

  async clearWishlist(userId: string) {
    await prisma.wishlistItem.deleteMany({
      where: { userId },
    });

    return true;
  }
}

export const wishlistService = new WishlistService();