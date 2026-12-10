import { prisma } from "../../config/database";

export class OrderRepository {
  async create(data: any) {
    return prisma.order.create({
      data,
      include: {
        items: true,
        address: true,
      },
    });
  }

  async findById(orderId: string) {
    return prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        address: true,
        payment: true,
        shipping: true,
      },
    });
  }

  async findByUser(userId: string, skip = 0, take = 10) {
    return prisma.order.findMany({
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
      take,
    });
  }

  async countByUser(userId: string) {
    return prisma.order.count({
      where: { userId },
    });
  }

  async update(orderId: string, data: any) {
    return prisma.order.update({
      where: { id: orderId },
      data,
      include: {
        items: true,
      },
    });
  }

  async findByOrderNumber(orderNumber: string) {
    return prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payment: true,
        shipping: true,
      },
    });
  }
}

export const orderRepository = new OrderRepository();