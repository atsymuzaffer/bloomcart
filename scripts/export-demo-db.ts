import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function exportDemoDb() {
  const url = process.env.DEMO_EXPORT_DATABASE_URL;
  if (!url) throw new Error("Set DEMO_EXPORT_DATABASE_URL to a disposable demo database.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const catalog = await prisma.category.findMany({
      where: { parentId: null },
      orderBy: { order: "asc" },
      take: 20,
      select: {
        products: {
          where: { isActive: true },
          orderBy: { createdAt: "asc" },
          take: 20,
          select: { basePrice: true },
        },
      },
    });
    const categories = catalog.map(({ products }, i) => ({
      name: `Sample Category ${i + 1}`,
      slug: `sample-category-${i + 1}`,
      products: products.map(({ basePrice }, j) => ({
        name: `Sample Product ${i + 1}-${j + 1}`,
        slug: `sample-product-${i + 1}-${j + 1}`,
        description: "Synthetic sample product.",
        basePrice: Number(basePrice),
      })),
    }));
    process.stdout.write(JSON.stringify({ categories }, null, 2) + "\n");
  } finally {
    await prisma.$disconnect();
  }
}

exportDemoDb().catch(() => {
  console.error("Export failed. Set DEMO_EXPORT_DATABASE_URL to a disposable demo database with the application schema.");
  process.exitCode = 1;
});
