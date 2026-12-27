import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import data from "../prisma/demo-data.json";

const placeholder = "/images/placeholder.svg";

async function seed() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required.");

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || password.length < 12 || Buffer.byteLength(password) > 72)) {
    throw new Error("Admin bootstrap requires a valid email and a password of at least 12 characters and at most 72 bytes.");
  }

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...data.siteSettings },
      update: {},
    });

    await prisma.deliveryZone.upsert({
      where: { id: "sample-delivery-zone" },
      create: { id: "sample-delivery-zone", ...data.deliveryZone },
      update: {},
    });
    await prisma.deliverySlot.upsert({
      where: { id: "sample-delivery-slot" },
      create: { id: "sample-delivery-slot", ...data.deliverySlot },
      update: {},
    });

    for (const { name, slug, products } of data.categories) {
      const category = await prisma.category.upsert({
        where: { slug },
        create: {
          name, slug, image: placeholder, bannerImage: placeholder,
          showOnHomepage: true, showInMainNav: true,
        },
        update: {},
      });
      for (const product of products) {
        await prisma.product.upsert({
          where: { slug: product.slug },
          create: {
            ...product,
            categoryId: category.id,
            showOnHomepage: true,
            isFeatured: true,
            occasionTags: [],
            flowerTypeTags: [],
            images: { create: { url: placeholder, alt: product.name } },
            variants: { create: { price: product.basePrice, stock: 20 } },
          },
          update: {},
        });
      }
    }

    if (!email || !password) {
      console.log("Admin bootstrap skipped: set both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the initial administrator.");
    } else if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
      console.log("Admin bootstrap skipped: the configured account already exists.");
    } else {
      await prisma.user.create({
        data: {
          name: "Store Administrator",
          email,
          passwordHash: await bcrypt.hash(password, 12),
          role: "ADMIN",
          isSuperAdmin: true,
          isActive: true,
        },
      });
      console.log("Initial administrator created.");
    }
    console.log("Synthetic catalog seed complete.");
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch(() => {
  console.error("Seed failed. Check the database connection, schema, and admin bootstrap settings.");
  process.exitCode = 1;
});
