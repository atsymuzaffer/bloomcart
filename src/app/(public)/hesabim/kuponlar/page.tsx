import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { CopyCode } from "@/components/account/copy-code";
import { EmptyState } from "@/components/shared/empty-state";
import { requireCustomer } from "@/lib/customer";
import { formatCurrency, formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Kuponlarım", robots: { index: false } };

export default async function CouponsPage() {
  const { id: userId } = await requireCustomer("/hesabim/kuponlar");
  const now = new Date();
  const coupons = await prisma.coupon.findMany({
    where: {
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        { OR: [{ targetAudience: "ALL_PUBLIC" }, { userCoupons: { some: { userId, isUsed: false } } }] },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
  const used = await prisma.order.groupBy({
    by: ["couponCode"],
    where: { userId, couponCode: { in: coupons.map((coupon) => coupon.code) }, status: { notIn: ["CANCELLED", "REFUNDED"] } },
    _count: true,
  });
  const timesUsed = new Map(used.map((row) => [row.couponCode, row._count]));
  // Hakkı dolan kupon ödeme sayfasında reddedileceği için burada da gösterilmez
  const usable = coupons.filter((coupon) =>
    (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit) &&
    (coupon.perUserLimit === null || (timesUsed.get(coupon.code) ?? 0) < coupon.perUserLimit)
  );

  return (
    <AccountShell title="Kuponlarım" text="Kodu ödeme sayfasındaki kupon alanına yazın.">
      {usable.length === 0 ? (
        <EmptyState title="Şu anda kuponunuz yok" text="Size tanımlanan kuponlar burada görünür." href="/indirimdekiler" action="İndirimdeki çiçeklere bak" />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {usable.map((coupon) => (
            <li key={coupon.id} className="rounded-2xl border border-border p-5">
              <p className="font-heading text-2xl font-semibold">{coupon.type === "PERCENT" ? `%${Number(coupon.value)} indirim` : `${formatCurrency(Number(coupon.value))} indirim`}</p>
              {coupon.title && <p className="mt-1">{coupon.title}</p>}
              <p className="mt-1 text-muted-foreground">
                {[
                  coupon.minOrderAmount && `En az ${formatCurrency(Number(coupon.minOrderAmount))} alışverişte`,
                  coupon.maxDiscount && `en fazla ${formatCurrency(Number(coupon.maxDiscount))}`,
                  coupon.scope !== "ALL" && "seçili ürünlerde",
                  coupon.endsAt && `son gün ${formatDate(coupon.endsAt)}`,
                ].filter(Boolean).join(", ") || "Alt limiti yok"}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3"><strong className="select-all text-lg">{coupon.code}</strong><CopyCode code={coupon.code} /></div>
            </li>
          ))}
        </ul>
      )}
    </AccountShell>
  );
}
