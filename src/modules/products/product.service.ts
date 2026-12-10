import { prisma } from "../../config/database";
import { ProductStatus, VendorStatus } from "@prisma/client";

interface CreateProductInput {
  categoryId: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number;
  sku?: string;
  stock: number;
  images?: string[];
  isFeatured?: boolean;
}

interface UpdateProductInput {
  categoryId?: string;
  name?: string;
  description?: string;
  price?: number;
  comparePrice?: number | null;
  sku?: string | null;
  stock?: number;
  images?: string[];
  status?: ProductStatus;
  isFeatured?: boolean;
}

class ProductService {
  // ==========================================
  // GET ALL PRODUCTS
  // ==========================================

  async getProducts(query: Record<string, unknown>) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
    const skip = (page - 1) * limit;

    const search = String(query.search || "").trim();
    const categoryId = query.categoryId
      ? String(query.categoryId)
      : undefined;

    const where = {
      status: ProductStatus.ACTIVE,
      ...(categoryId && { categoryId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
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
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ==========================================
  // GET SINGLE PRODUCT
  // ==========================================

  async getProduct(productId: string) {
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        status: ProductStatus.ACTIVE,
      },
      include: {
        vendor: {
          select: {
            id: true,
            businessName: true,
            slug: true,
          },
        },
        category: true,
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      throw new Error("Product not found.");
    }

    return product;
  }

  // ==========================================
  // CREATE PRODUCT
  // ==========================================

  async createProduct(userId: string, data: CreateProductInput) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor || vendor.status !== VendorStatus.APPROVED) {
      throw new Error("You need an approved vendor account to add products.");
    }

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category || !category.isActive) {
      throw new Error("Selected category is unavailable.");
    }

    const slug = this.generateSlug(data.name);

    const existingProduct = await prisma.product.findUnique({
      where: { slug },
    });

    if (existingProduct) {
      throw new Error("A product with this name already exists.");
    }

    if (data.sku) {
      const existingSku = await prisma.product.findUnique({
        where: { sku: data.sku },
      });

      if (existingSku) {
        throw new Error("This SKU is already in use.");
      }
    }

    return prisma.product.create({
      data: {
        vendorId: vendor.id,
        categoryId: data.categoryId,
        name: data.name,
        slug,
        description: data.description,
        price: data.price,
        comparePrice: data.comparePrice,
        sku: data.sku,
        stock: data.stock,
        images: data.images || [],
        isFeatured: false,
        status:
          data.stock > 0
            ? ProductStatus.ACTIVE
            : ProductStatus.OUT_OF_STOCK,
      },
    });
  }

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  async updateProduct(
    userId: string,
    productId: string,
    data: UpdateProductInput
  ) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new Error("Vendor profile not found.");
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        vendorId: vendor.id,
      },
    });

    if (!product) {
      throw new Error("Product not found or you do not own this product.");
    }

    if (data.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: data.categoryId },
      });

      if (!category || !category.isActive) {
        throw new Error("Selected category is unavailable.");
      }
    }

    if (data.sku && data.sku !== product.sku) {
      const existingSku = await prisma.product.findUnique({
        where: { sku: data.sku },
      });

      if (existingSku) {
        throw new Error("This SKU is already in use.");
      }
    }

    const updateData: Record<string, unknown> = { ...data };

    if (data.name && data.name !== product.name) {
      const slug = this.generateSlug(data.name);

      const existingSlug = await prisma.product.findFirst({
        where: {
          slug,
          NOT: { id: productId },
        },
      });

      if (existingSlug) {
        throw new Error("A product with this name already exists.");
      }

      updateData.slug = slug;
    }

    if (data.stock !== undefined) {
      if (data.stock <= 0) {
        updateData.status = ProductStatus.OUT_OF_STOCK;
      } else if (product.status === ProductStatus.OUT_OF_STOCK) {
        updateData.status = ProductStatus.ACTIVE;
      }
    }

    return prisma.product.update({
      where: { id: productId },
      data: updateData,
    });
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  async deleteProduct(userId: string, productId: string) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new Error("Vendor profile not found.");
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        vendorId: vendor.id,
      },
    });

    if (!product) {
      throw new Error("Product not found or you do not own this product.");
    }

    // Keep historical order records intact.
    await prisma.product.update({
      where: { id: productId },
      data: {
        status: ProductStatus.INACTIVE,
      },
    });

    return true;
  }

  // ==========================================
  // GENERATE PRODUCT SLUG
  // ==========================================

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
}

export const productService = new ProductService();