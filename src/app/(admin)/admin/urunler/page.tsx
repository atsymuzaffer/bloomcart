import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "@phosphor-icons/react/ssr";
import { ProductTable } from "@/components/admin/product-table";

export const metadata = { title: "Ürün Yönetimi | Admin Paneli" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Ürün Yönetimi</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Toplam {formattedProducts.length} ürün listeleniyor. Sağdaki kalem ikonuyla düzenleyebilir, doğrudan silebilir veya mağazada görüntüleyebilirsiniz.
          </p>
        </div>
        <Button asChild className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs">
          <Link href="/admin/urunler/yeni">
            <Plus className="mr-1.5 h-4 w-4" />
            Yeni Ürün Ekle
          </Link>
        </Button>
      </div>

      <ProductTable products={formattedProducts} />
    </div>
  );
}
