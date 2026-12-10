import { prisma } from "../../config/database";

class VendorRepository {
  // Find vendor by ID
  async findById(vendorId: string) {
    return prisma.vendor.findUnique({
      where: { id: vendorId },
    });
  }

  // Find vendor by user ID
  async findByUserId(userId: string) {
    return prisma.vendor.findUnique({
      where: { userId },
    });
  }

  // Find vendor by slug
  async findBySlug(slug: string) {
    return prisma.vendor.findUnique({
      where: { slug },
    });
  }

  // Create vendor
  async create(data: {
    userId: string;
    businessName: string;
    slug: string;
    description?: string;
    email: string;
    phone: string;
    address?: string;
  }) {
    return prisma.vendor.create({
      data,
    });
  }

  // Update vendor
  async update(
    userId: string,
    data: Record<string, unknown>
  ) {
    return prisma.vendor.update({
      where: { userId },
      data,
    });
  }

  // Get vendor with products
  async findWithProducts(userId: string) {
    return prisma.vendor.findUnique({
      where: { userId },
      include: {
        products: true,
      },
    });
  }
}

export const vendorRepository = new VendorRepository();