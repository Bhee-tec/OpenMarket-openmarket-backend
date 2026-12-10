import { prisma } from "../../config/database";
import { Prisma, ProductStatus } from "@prisma/client";

class ProductRepository {
  // Find product by ID
  async findById(productId: string) {
    return prisma.product.findUnique({
      where: { id: productId },
    });
  }

  // Find product by slug
  async findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
    });
  }

  // Find product by SKU
  async findBySku(sku: string) {
    return prisma.product.findUnique({
      where: { sku },
    });
  }

  // Get products
  async findMany(
    where: Prisma.ProductWhereInput,
    skip: number,
    take: number
  ) {
    return prisma.product.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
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
    });
  }

  // Count products
  async count(where: Prisma.ProductWhereInput) {
    return prisma.product.count({ where });
  }

  // Create product
  async create(data: Prisma.ProductCreateInput) {
    return prisma.product.create({ data });
  }

  // Update product
  async update(
    productId: string,
    data: Prisma.ProductUpdateInput
  ) {
    return prisma.product.update({
      where: { id: productId },
      data,
    });
  }

  // Delete product (soft delete)
  async deactivate(productId: string) {
    return prisma.product.update({
      where: { id: productId },
      data: {
        status: ProductStatus.INACTIVE,
      },
    });
  }
}

export const productRepository = new ProductRepository();