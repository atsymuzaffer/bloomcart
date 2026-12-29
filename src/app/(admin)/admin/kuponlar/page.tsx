import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { storeToday } from "@/lib/commerce/dates";
import { prisma } from "@/lib/prisma";
import { CouponManager } from "@/components/admin/coupon-manager";

export const metadata = { title: "Kuponlar" };

export default async function AdminCouponsPage() {
  await requirePagePermission("coupons.view");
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
    <div>
      <PageHeader title="Kuponlar" text="İndirim kodlarını, koşullarını ve kimlerin kullanabileceğini belirleyin." />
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
          startsAt: c.startsAt ? storeToday(c.startsAt) : null,
          endsAt: c.endsAt ? storeToday(c.endsAt) : null,
          usageLimit: c.usageLimit,
          usedCount: c.usedCount,
          perUserLimit: c.perUserLimit,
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
