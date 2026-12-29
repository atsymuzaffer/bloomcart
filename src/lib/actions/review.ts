"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { recalculateRating } from "@/lib/reviews";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1, "1 ile 5 arasında puan verin.").max(5),
  comment: z.string().trim().max(2000),
});

export async function submitProductReview(input: z.input<typeof reviewSchema>) {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Yorum yazmak için giriş yapın." };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const { productId, rating, comment } = parsed.data;
  const userId = session.user.id;

  const purchased = await prisma.orderItem.findFirst({
    where: { productId, order: { userId, status: "DELIVERED" } },
    select: { id: true },
  });
  if (!purchased) return { success: false, error: "Yalnızca size teslim edilen ürünleri değerlendirebilirsiniz." };

  // Değişen yorum yeniden onaya düşer
  const existing = await prisma.review.findFirst({ where: { userId, productId } });
  const data = { rating, comment: comment || null, isApproved: false };
  if (existing) {
    await prisma.review.update({ where: { id: existing.id }, data });
    if (existing.isApproved) await recalculateRating(productId);
  } else {
    await prisma.review.create({ data: { ...data, userId, productId } });
  }
  revalidatePath("/hesabim/degerlendirmeler");
  return { success: true };
}
