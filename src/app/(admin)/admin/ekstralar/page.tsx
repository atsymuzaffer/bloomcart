import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AddonManager } from "@/components/admin/addon-manager";

export const metadata = {
  title: "Ekstralar | Florist Commerce Admin",
};

export default async function AddonsPage() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/admin/login");
  }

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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Ekstralar (Addon)</h1>
        <p className="text-muted-foreground mt-2">
          Ürünlerin yanında satılabilecek ek ürünleri (çikolata, vazo, ayıcık vb.) genel, kategori ağacı veya özel ürün bazlı buradan yönetebilirsiniz.
        </p>
      </div>

      <AddonManager
        initialAddons={sanitizedAddons}
        categories={categories}
        products={products}
      />
    </div>
  );
}
