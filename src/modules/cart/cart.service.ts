import { prisma } from "../../config/database";
import { ProductStatus } from "@prisma/client";

interface AddCartItemInput {
  productId: string;
  quantity: number;
}

class CartService {
  // ==========================================
  // GET CART
  // ==========================================

  async getCart(userId: string) {
    const items = await prisma.cartItem.findMany({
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
      orderBy: { createdAt: "desc" },
    });

    const validItems = items.filter(
      (item) => item.product.status === ProductStatus.ACTIVE
    );

    const subtotal = validItems.reduce(
      (total, item) =>
        total + Number(item.product.price) * item.quantity,
      0
    );

    return {
      items: validItems,
      itemCount: validItems.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      subtotal,
    };
  }

  // ==========================================
  // ADD ITEM TO CART
  // ==========================================

  async addItem(userId: string, data: AddCartItemInput) {
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product || product.status !== ProductStatus.ACTIVE) {
      throw new Error("Product is unavailable.");
    }

    if (product.stock < data.quantity) {
      throw new Error("Requested quantity exceeds available stock.");
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        userId,
        productId: data.productId,
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + data.quantity;

      if (newQuantity > product.stock) {
        throw new Error("Requested quantity exceeds available stock.");
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId,
          productId: data.productId,
          quantity: data.quantity,
        },
      });
    }

    return this.getCart(userId);
  }

  // ==========================================
  // UPDATE ITEM QUANTITY
  // ==========================================

  async updateItem(
    userId: string,
    itemId: string,
    quantity: number
  ) {
    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        userId,
      },
      include: {
        product: true,
      },
    });

    if (!item) {
      throw new Error("Cart item not found.");
    }

    if (item.product.status !== ProductStatus.ACTIVE) {
      throw new Error("This product is unavailable.");
    }

    if (quantity > item.product.stock) {
      throw new Error("Requested quantity exceeds available stock.");
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    return this.getCart(userId);
  }

  // ==========================================
  // REMOVE ITEM
  // ==========================================

  async removeItem(userId: string, itemId: string) {
    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        userId,
      },
    });

    if (!item) {
      throw new Error("Cart item not found.");
    }

    await prisma.cartItem.delete({
      where: { id: itemId },
    });

    return this.getCart(userId);
  }

  // ==========================================
  // CLEAR CART
  // ==========================================

  async clearCart(userId: string) {
    await prisma.cartItem.deleteMany({
      where: { userId },
    });

    return true;
  }
}

export const cartService = new CartService();