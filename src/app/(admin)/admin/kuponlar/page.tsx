import { prisma } from "@/lib/prisma";
import { CouponManager } from "@/components/admin/coupon-manager";

export const metadata = { title: "Kupon Yönetimi | Admin" };

export default async function AdminCouponsPage() {
  const [coupons, categories, products] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { order: "asc" },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, categoryId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">İndirim Kuponları</h1>
        <p className="mt-1 text-xs text-slate-500">
          Kişiselleştirilmiş müşteri kuponları, genel indirim kodları, kategori ve ürün bazlı kampanyaları yönetin.
        </p>
      </div>
      <CouponManager
        coupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          title: c.title || "",
          description: c.description || "",
          type: c.type,
          value: Number(c.value),
          minOrderAmount: c.minOrderAmount ? Number(c.minOrderAmount) : null,
          maxDiscount: c.maxDiscount ? Number(c.maxDiscount) : null,
          startsAt: c.startsAt ? c.startsAt.toISOString().split("T")[0] : null,
          endsAt: c.endsAt ? c.endsAt.toISOString().split("T")[0] : null,
          usageLimit: c.usageLimit,
          usedCount: c.usedCount,
          isActive: c.isActive,
          scope: c.scope,
          categoryIds: c.categoryIds,
          productIds: c.productIds,
          targetAudience: c.targetAudience,
        }))}
        categories={categories}
        products={products}
      />
    </div>
  );
}
