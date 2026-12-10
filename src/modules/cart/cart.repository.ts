import { prisma } from "../../config/database";

class CartRepository {
  // Get user's cart
  async findByUserId(userId: string) {
    return prisma.cartItem.findMany({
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
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // Find cart item
  async findItem(userId: string, productId: string) {
    return prisma.cartItem.findFirst({
      where: {
        userId,
        productId,
      },
    });
  }

  // Add item
  async create(
    userId: string,
    productId: string,
    quantity: number
  ) {
    return prisma.cartItem.create({
      data: {
        userId,
        productId,
        quantity,
      },
    });
  }

  // Update item quantity
  async update(itemId: string, quantity: number) {
    return prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  // Remove item
  async delete(itemId: string) {
    return prisma.cartItem.delete({
      where: { id: itemId },
    });
  }

  // Clear user's cart
  async clear(userId: string) {
    return prisma.cartItem.deleteMany({
      where: { userId },
    });
  }
}

export const cartRepository = new CartRepository();