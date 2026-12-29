import "server-only";
import { prisma } from "@/lib/prisma";

/** Kod gerçekten kullanılabilir durumdaysa döner; geçersiz kupon müşteriye hiç gösterilmez. */
export async function getValidCouponCode(code: string | null | undefined): Promise<string | null> {
  if (!code) return null;
  const now = new Date();
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  const valid =
    coupon?.isActive &&
    (!coupon.startsAt || coupon.startsAt <= now) &&
    (!coupon.endsAt || coupon.endsAt >= now) &&
    (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit);
  return valid ? coupon.code : null;
}
