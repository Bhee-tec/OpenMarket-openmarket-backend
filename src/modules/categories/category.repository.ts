import { prisma } from "../../config/database";

class CategoryRepository {
  // Find category by ID
  async findById(categoryId: string) {
    return prisma.category.findUnique({
      where: { id: categoryId },
    });
  }

  // Find category by slug
  async findBySlug(slug: string) {
    return prisma.category.findUnique({
      where: { slug },
    });
  }

  // Get all active categories
  async findAll() {
    return prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  // Create category
  async create(data: {
    name: string;
    slug: string;
    description?: string;
    image?: string;
  }) {
    return prisma.category.create({
      data,
    });
  }

  // Update category
  async update(
    categoryId: string,
    data: Record<string, unknown>
  ) {
    return prisma.category.update({
      where: { id: categoryId },
      data,
    });
  }

  // Delete category
  async delete(categoryId: string) {
    return prisma.category.delete({
      where: { id: categoryId },
    });
  }

  // Count products in category
  async countProducts(categoryId: string) {
    return prisma.product.count({
      where: { categoryId },
    });
  }
}

export const categoryRepository = new CategoryRepository();