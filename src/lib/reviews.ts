import "server-only";
import { prisma } from "@/lib/prisma";

/** Ürünün puanını yalnızca yayındaki yorumlardan yeniden hesaplar. */
export async function recalculateRating(productId: string) {
  const { _avg, _count } = await prisma.review.aggregate({
    where: { productId, isApproved: true },
    _avg: { rating: true },
    _count: true,
  });
  await prisma.product.update({
    where: { id: productId },
    data: { avgRating: Math.round((_avg.rating ?? 0) * 10) / 10, reviewCount: _count },
  });
}
