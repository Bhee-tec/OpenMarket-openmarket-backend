import { prisma } from "../../config/database";
import { VendorStatus, UserRole } from "@prisma/client";

interface VendorApplicationInput {
  businessName: string;
  description?: string;
  email: string;
  phone: string;
  address?: string;
}

interface UpdateVendorInput {
  businessName?: string;
  description?: string;
  logo?: string | null;
  banner?: string | null;
  email?: string;
  phone?: string;
  address?: string;
}

class VendorService {
  // ==========================================
  // GET VENDOR PROFILE
  // ==========================================

  async getProfile(userId: string) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      include: {
        products: {
          select: {
            id: true,
            name: true,
            price: true,
            status: true,
          },
        },
      },
    });

    if (!vendor) {
      throw new Error("Vendor profile not found.");
    }

    return vendor;
  }

  // ==========================================
  // APPLY TO BECOME A VENDOR
  // ==========================================

  async apply(userId: string, data: VendorApplicationInput) {
    const existingVendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (existingVendor) {
      throw new Error("You have already submitted a vendor application.");
    }

    const businessName = data.businessName.trim();

    const slug = businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const existingSlug = await prisma.vendor.findUnique({
      where: { slug },
    });

    if (existingSlug) {
      throw new Error("This business name is already registered.");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found.");
    }

    if (user.status !== "ACTIVE") {
      throw new Error("Your account is not active.");
    }

    const vendor = await prisma.$transaction(async (tx) => {
      const newVendor = await tx.vendor.create({
        data: {
          userId,
          businessName,
          slug,
          description: data.description,
          email: data.email,
          phone: data.phone,
          address: data.address,
          status: VendorStatus.PENDING,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          role: UserRole.VENDOR,
        },
      });

      return newVendor;
    });

    return vendor;
  }

  // ==========================================
  // UPDATE VENDOR PROFILE
  // ==========================================

  async updateProfile(userId: string, data: UpdateVendorInput) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new Error("Vendor profile not found.");
    }

    if (vendor.status !== VendorStatus.APPROVED) {
      throw new Error("Your vendor account must be approved before making changes.");
    }

    const updateData: UpdateVendorInput & { slug?: string } = {
      ...data,
    };

    if (
      data.businessName &&
      data.businessName.trim() !== vendor.businessName
    ) {
      const businessName = data.businessName.trim();

      const slug = businessName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const existingSlug = await prisma.vendor.findFirst({
        where: {
          slug,
          NOT: { id: vendor.id },
        },
      });

      if (existingSlug) {
        throw new Error("This business name is already in use.");
      }

      updateData.businessName = businessName;
      updateData.slug = slug;
    }

    return prisma.vendor.update({
      where: { userId },
      data: updateData,
    });
  }
}

export const vendorService = new VendorService();