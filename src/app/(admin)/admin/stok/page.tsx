import Link from "next/link";
import { AdminTable, PageHeader, cellClass } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { SearchBar } from "@/components/admin/search-bar";
import { StockInput } from "@/components/admin/stock-input";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { toVariantOption } from "@/lib/data/catalog";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Stok" };

export default async function StockPage({ searchParams }: { searchParams: Promise<{ q?: string; sayfa?: string }> }) {
  const user = await requirePagePermission("products.view");
  const { q, sayfa } = await searchParams;
  const page = parsePage(sayfa);
  const where = q?.trim() ? { product: { name: { contains: q.trim(), mode: "insensitive" as const } } } : {};
  const [variants, total] = await Promise.all([
    prisma.productVariant.findMany({
      where,
      include: { product: true, _count: { select: { stockAlerts: { where: { notifiedAt: null } } } } },
      orderBy: [{ stock: "asc" }, { id: "asc" }],
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    }),
    prisma.productVariant.count({ where }),
  ]);
  const canEdit = hasPermission(user, "products.edit");
  return (
    <>
      <PageHeader title="Stok" text="Azalan ürünler üstte. Eksiltmek için başına eksi koyun, örneğin -3." />
      <SearchBar defaultValue={q} placeholder="Ürün adı" />
      <AdminTable head={["Ürün", "Boy", "Stok", "Haber bekleyen", canEdit ? "Stok ekle" : ""]} empty={variants.length === 0 && "Ürün bulunamadı."}>
        {variants.map((variant) => (
          <tr key={variant.id}>
            <td className={cellClass}><Link href={`/admin/urunler/${variant.productId}`} className="font-medium underline-offset-4 hover:underline">{variant.product.name}</Link>{!variant.product.isActive && <span className="text-sm text-muted-foreground"> (kapalı)</span>}</td>
            <td className={cellClass}>{toVariantOption(variant).label}</td>
            <td className={`${cellClass} font-semibold tabular-nums ${variant.stock === 0 ? "text-destructive" : variant.stock < 5 ? "text-accent" : ""}`}>{variant.stock === 0 ? "Tükendi" : variant.stock}</td>
            <td className={cellClass}>{variant._count.stockAlerts > 0 ? `${variant._count.stockAlerts} kişi` : ""}</td>
            <td className={cellClass}>{canEdit && <StockInput variantId={variant.id} name={variant.product.name} />}</td>
          </tr>
        ))}
      </AdminTable>
      <Pager page={page} total={total} params={{ q }} />
    </>
  );
}
