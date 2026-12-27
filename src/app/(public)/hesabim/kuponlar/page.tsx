import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CouponCardList } from "@/components/account/coupon-card-list";
import { Tag } from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Kuponlarım & İndirimlerim | Florist Commerce",
};

export default async function UserCouponsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris?callbackUrl=/hesabim/kuponlar");
  }

  const now = new Date();

  // 1. Kullanıcıya özel tanımlanmış kuponlar (UserCoupon)
  const userCoupons = await prisma.userCoupon.findMany({
    where: {
      userId: session.user.id,
      isUsed: false,
      coupon: {
        isActive: true,
        OR: [{ endsAt: null }, { endsAt: { gte: now } }],
      },
    },
    include: {
      coupon: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // 2. Genel Herkese Açık Aktif Kuponlar
  const publicCoupons = await prisma.coupon.findMany({
    where: {
      targetAudience: "ALL_PUBLIC",
      isActive: true,
      OR: [{ endsAt: null }, { endsAt: { gte: now } }],
    },
    orderBy: { createdAt: "desc" },
  });

  // Birleştir ve tekilleştir
  const combinedMap = new Map<string, any>();

  for (const uc of userCoupons) {
    combinedMap.set(uc.coupon.id, {
      ...uc.coupon,
      isAssignedToUser: true,
    });
  }

  for (const pc of publicCoupons) {
    if (!combinedMap.has(pc.id)) {
      combinedMap.set(pc.id, {
        ...pc,
        isAssignedToUser: false,
      });
    }
  }

  const formatted = Array.from(combinedMap.values()).map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title || "",
    description: c.description || "",
    type: c.type,
    value: Number(c.value),
    minOrderAmount: c.minOrderAmount ? Number(c.minOrderAmount) : null,
    maxDiscount: c.maxDiscount ? Number(c.maxDiscount) : null,
    endsAt: c.endsAt ? c.endsAt.toISOString() : null,
    scope: c.scope,
    categoryIds: c.categoryIds,
    productIds: c.productIds,
    isAssignedToUser: c.isAssignedToUser,
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <Tag className="h-7 w-7 text-emerald-700" />
          Kuponlarım & İndirimlerim
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Hesabınıza özel tanımlanmış indirimler ve siparişlerinizde kullanabileceğiniz aktif kampanyalar.
        </p>
      </div>

      <CouponCardList coupons={formatted} />
    </div>
  );
}
