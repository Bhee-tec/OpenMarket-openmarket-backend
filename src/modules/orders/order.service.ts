import { randomUUID } from "crypto";
import { prisma } from "../../config/database";
import { OrderStatus, ProductStatus } from "@prisma/client";

interface CreateOrderInput {
  addressId: string;
  notes?: string;
  couponCode?: string;
}

export class OrderService {
  async createOrder(userId: string, input: CreateOrderInput) {
    const { addressId, notes, couponCode } = input;

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!address) {
      throw new Error("Delivery address not found");
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            vendor: true,
          },
        },
      },
    });

    if (!cartItems.length) {
      throw new Error("Your cart is empty");
    }

    let subtotal = 0;

    for (const item of cartItems) {
      const product = item.product;

      if (product.status !== ProductStatus.ACTIVE) {
        throw new Error(`${product.name} is no longer available`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      subtotal += Number(product.price) * item.quantity;
    }

    let discount = 0;
    let couponId: string | undefined;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: {
          code: couponCode.toUpperCase(),
        },
      });

      if (
        !coupon ||
        !coupon.isActive ||
        (coupon.startsAt && coupon.startsAt > new Date()) ||
        (coupon.expiresAt && coupon.expiresAt < new Date()) ||
        (coupon.usageLimit !== null &&
          coupon.usageCount >= coupon.usageLimit) ||
        (coupon.minOrderAmount !== null &&
          subtotal < Number(coupon.minOrderAmount))
      ) {
        throw new Error("Invalid or expired coupon");
      }

      discount =
        coupon.type === "PERCENTAGE"
          ? (subtotal * Number(coupon.value)) / 100
          : Number(coupon.value);

      if (coupon.maxDiscount !== null) {
        discount = Math.min(discount, Number(coupon.maxDiscount));
      }

      discount = Math.min(discount, subtotal);
      couponId = coupon.id;
    }

    const shippingFee = 0;
    const total = subtotal - discount + shippingFee;

    return prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber: `CMV-${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`,
          userId,
          addressId,
          subtotal,
          shippingFee,
          discount,
          total,
          couponId,
          notes,
          status: OrderStatus.PENDING,
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              vendorId: item.product.vendorId,
              productName: item.product.name,
              quantity: item.quantity,
              price: item.product.price,
              subtotal: Number(item.product.price) * item.quantity,
            })),
          },
        },
        include: {
          items: true,
          address: true,
        },
      });

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: {
            usageCount: {
              increment: 1,
            },
          },
        });
      }

      await tx.cartItem.deleteMany({
        where: { userId },
      });

      return order;
    });
  }

  async getMyOrders(
    userId: string,
    query: Record<string, unknown>
  ) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        include: {
          items: true,
          payment: true,
          shipping: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.order.count({
        where: { userId },
      }),
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: true,
        address: true,
        payment: true,
        shipping: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    return order;
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    if (
      order.status !== OrderStatus.PENDING &&
      order.status !== OrderStatus.CONFIRMED
    ) {
      throw new Error("This order cannot be cancelled");
    }

    return prisma.$transaction(async (tx) => {
      const cancelledOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.CANCELLED,
        },
        include: {
          items: true,
        },
      });

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      return cancelledOrder;
    });
  }
}

export const orderService = new OrderService();