import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { DiscountType, ProductSize } from "../src/generated/prisma/enums";
import data from "../prisma/demo-data.json";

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
    // Tekrar çalıştırmak panelde yapılan değişiklikleri ezmez: update alanları boştur.
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...data.siteSettings },
      update: {},
    });
    for (const zone of data.deliveryZones) {
      await prisma.deliveryZone.upsert({ where: { id: zone.id }, create: zone, update: {} });
    }
    for (const slot of data.deliverySlots) {
      await prisma.deliverySlot.upsert({ where: { id: slot.id }, create: slot, update: {} });
    }
    for (const coupon of data.coupons) {
      await prisma.coupon.upsert({
        where: { code: coupon.code },
        create: { ...coupon, type: coupon.type as DiscountType },
        update: {},
      });
    }

    let homepageOrder = 0;
    for (const [order, { products, ...category }] of data.categories.entries()) {
      const { id: categoryId } = await prisma.category.upsert({
        where: { slug: category.slug },
        create: { ...category, order, homepageOrder: order, showOnHomepage: true, showInMainNav: true },
        update: {},
      });
      for (const { image, variants, ...product } of products) {
        await prisma.product.upsert({
          where: { slug: product.slug },
          create: {
            ...product,
            categoryId,
            showOnHomepage: true,
            homepageOrder: homepageOrder++,
            images: { create: { url: image, alt: product.name } },
            variants: { create: variants.map((variant) => ({ ...variant, size: variant.size as ProductSize })) },
          },
          update: {},
        });
      }
    }

    // Gönderim amacı kategorileri ürünleri occasionTags üzerinden listeler
    const occasions = await prisma.category.upsert({
      where: { slug: "gonderim-amaci" },
      create: { name: "Gönderim amacı", slug: "gonderim-amaci", order: 99 },
      update: {},
    });
    for (const [order, occasion] of data.occasions.entries()) {
      await prisma.category.upsert({
        where: { slug: occasion.slug },
        create: { ...occasion, order, parentId: occasions.id },
        update: {},
      });
    }

    for (const addon of data.addons) {
      await prisma.addon.upsert({ where: { id: addon.id }, create: addon, update: {} });
    }
    for (const banner of data.banners) {
      await prisma.banner.upsert({ where: { id: banner.id }, create: banner, update: {} });
    }
    for (const note of data.giftNotes) {
      await prisma.giftNoteTemplate.upsert({ where: { id: note.id }, create: note, update: {} });
    }
    for (const post of data.blogPosts) {
      await prisma.blogPost.upsert({
        where: { slug: post.slug },
        create: { ...post, isPublished: true, publishedAt: new Date() },
        update: {},
      });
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

seed().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  console.error("Seed failed. Check the database connection, schema, and admin bootstrap settings.");
  process.exitCode = 1;
});
