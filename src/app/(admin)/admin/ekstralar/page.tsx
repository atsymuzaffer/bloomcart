import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { AddonManager } from "@/components/admin/addon-manager";

export const metadata = { title: "Ekstralar" };

export default async function AddonsPage() {
  await requirePagePermission("addons.view");

  const [addons, categories, products] = await Promise.all([
    prisma.addon.findMany({
      include: {
        categories: {
          include: {
            category: {
              select: { id: true, name: true, slug: true, parentId: true },
            },
          },
        },
        products: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, categoryId: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true, parentId: true },
      orderBy: { order: "asc" },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, categoryId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const sanitizedAddons = addons.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    price: Number(a.price),
    image: a.image,
    isActive: a.isActive,
    targetType: a.targetType,
    categories: a.categories.map((c) => ({
      category: {
        id: c.category.id,
        name: c.category.name,
        slug: c.category.slug,
        parentId: c.category.parentId,
      },
    })),
    products: a.products.map((p) => ({
      product: {
        id: p.product.id,
        name: p.product.name,
        slug: p.product.slug,
        categoryId: p.product.categoryId,
      },
    })),
  }));

  return (
    <div>
      <PageHeader title="Ekstralar" text="Çiçeğin yanında önerilen vazo, çikolata gibi küçük ürünler." />

      <AddonManager
        initialAddons={sanitizedAddons}
        categories={categories}
        products={products}
      />
    </div>
  );
}
