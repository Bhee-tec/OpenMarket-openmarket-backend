import { prisma } from "../../config/database";

interface CreateCategoryInput {
  name: string;
  description?: string;
  image?: string;
}

interface UpdateCategoryInput {
  name?: string;
  description?: string;
  image?: string | null;
  isActive?: boolean;
}

class CategoryService {
  // ==========================================
  // GET ALL CATEGORIES
  // ==========================================

  async getCategories() {
    return prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            products: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
    });
  }

  // ==========================================
  // GET SINGLE CATEGORY
  // ==========================================

  async getCategory(categoryId: string) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
      include: {
        products: {
          where: { status: "ACTIVE" },
          take: 12,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!category) {
      throw new Error("Category not found.");
    }

    return category;
  }

  // ==========================================
  // CREATE CATEGORY
  // ==========================================

  async createCategory(data: CreateCategoryInput) {
    const name = data.name.trim();
    const slug = this.generateSlug(name);

    const existingCategory = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      throw new Error("A category with this name already exists.");
    }

    return prisma.category.create({
      data: {
        name,
        slug,
        description: data.description,
        image: data.image,
        isActive: true,
      },
    });
  }

  // ==========================================
  // UPDATE CATEGORY
  // ==========================================

  async updateCategory(
    categoryId: string,
    data: UpdateCategoryInput
  ) {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new Error("Category not found.");
    }

    const updateData: UpdateCategoryInput & { slug?: string } = {
      ...data,
    };

    if (data.name && data.name.trim() !== category.name) {
      const name = data.name.trim();
      const slug = this.generateSlug(name);

      const existingCategory = await prisma.category.findFirst({
        where: {
          slug,
          NOT: { id: categoryId },
        },
      });

      if (existingCategory) {
        throw new Error("A category with this name already exists.");
      }

      updateData.name = name;
      updateData.slug = slug;
    }

    return prisma.category.update({
      where: { id: categoryId },
      data: updateData,
    });
  }

  // ==========================================
  // DELETE CATEGORY
  // ==========================================

  async deleteCategory(categoryId: string) {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new Error("Category not found.");
    }

    const productCount = await prisma.product.count({
      where: { categoryId },
    });

    if (productCount > 0) {
      throw new Error(
        "This category contains products and cannot be deleted."
      );
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    return true;
  }

  // ==========================================
  // GENERATE SLUG
  // ==========================================

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
}

export const categoryService = new CategoryService();