import { prisma } from "../../config/database";

export class PaymentRepository {
  async create(data: any) {
    return prisma.payment.create({
      data,
    });
  }

  async findById(paymentId: string) {
    return prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: true,
      },
    });
  }

  async findByReference(reference: string) {
    return prisma.payment.findUnique({
      where: { reference },
      include: {
        order: true,
      },
    });
  }

  async findByOrder(orderId: string) {
    return prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: true,
      },
    });
  }

  async update(paymentId: string, data: any) {
    return prisma.payment.update({
      where: { id: paymentId },
      data,
    });
  }

  async updateByReference(reference: string, data: any) {
    return prisma.payment.update({
      where: { reference },
      data,
    });
  }
}

export const paymentRepository = new PaymentRepository();