import { PrismaClient, UserRole, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // ==========================================
  // ADMIN ACCOUNT
  // ==========================================

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be defined.");
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: {
      email: adminEmail,
    },
    update: {},
    create: {
      firstName: "CMV",
      lastName: "Administrator",
      email: adminEmail,
      password: hashedPassword,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      isVerified: true,
    },
  });

  console.log("Admin account created or already exists.");

  // ==========================================
  // PRODUCT CATEGORIES
  // ==========================================

  const categories = [
    {
      name: "Electronics",
      slug: "electronics",
      description: "Electronic devices and accessories.",
    },
    {
      name: "Fashion",
      slug: "fashion",
      description: "Clothing, footwear and fashion accessories.",
    },
    {
      name: "Home & Living",
      slug: "home-living",
      description: "Furniture, appliances and home essentials.",
    },
    {
      name: "Phones & Tablets",
      slug: "phones-tablets",
      description: "Mobile phones, tablets and accessories.",
    },
    {
      name: "Computers",
      slug: "computers",
      description: "Laptops, desktops and computer accessories.",
    },
    {
      name: "Beauty & Personal Care",
      slug: "beauty-personal-care",
      description: "Beauty, skincare and personal care products.",
    },
    {
      name: "Sports & Outdoors",
      slug: "sports-outdoors",
      description: "Sports equipment and outdoor accessories.",
    },
    {
      name: "Food & Groceries",
      slug: "food-groceries",
      description: "Food products and everyday groceries.",
    },
    {
      name: "Automotive",
      slug: "automotive",
      description: "Automotive products and accessories.",
    },
    {
      name: "Books & Stationery",
      slug: "books-stationery",
      description: "Books, educational materials and stationery.",
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {},
      create: category,
    });
  }

  console.log("Product categories seeded.");

  // ==========================================
  // PLATFORM SETTINGS
  // ==========================================

  const settings = [
    {
      key: "platform_name",
      value: "CMV Market",
      description: "Marketplace name.",
    },
    {
      key: "platform_currency",
      value: "NGN",
      description: "Default marketplace currency.",
    },
    {
      key: "default_commission_rate",
      value: 10,
      description: "Default vendor commission percentage.",
    },
    {
      key: "minimum_order_amount",
      value: 0,
      description: "Minimum order amount.",
    },
    {
      key: "free_shipping_threshold",
      value: 50000,
      description: "Minimum purchase for free shipping.",
    },
    {
      key: "maintenance_mode",
      value: false,
      description: "Controls marketplace maintenance mode.",
    },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: {
        key: setting.key,
      },
      update: {},
      create: setting,
    });
  }

  console.log("Platform settings seeded.");

  console.log("Database seeding completed successfully.");
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });