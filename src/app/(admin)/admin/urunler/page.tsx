import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { ProductTable } from "@/components/admin/product-table";

export const metadata = { title: "Ürünler" };
export default async function AdminProductsPage() {
  await requirePagePermission("products.view");
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      variants: { select: { stock: true } },
      images: {
        orderBy: { order: "asc" },
        take: 1,
        select: { url: true },
      },
    },
  });

  const formattedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    basePrice: Number(p.basePrice),
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    showOnHomepage: p.showOnHomepage,
    category: {
      name: p.category?.name ?? "Kategorisiz",
    },
    images: p.images.map((img) => ({
      url: img.url,
    })),
    variants: p.variants.map((v) => ({
      stock: v.stock,
    })),
  }));

  return (
    <div>
      <PageHeader title="Ürünler" />
      <ProductTable products={formattedProducts} />
    </div>
  );
}
