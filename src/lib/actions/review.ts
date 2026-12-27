"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function submitProductReview(data: {
  productId: string;
  rating: number;
  comment: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Yorum yapmak için giriş yapmalısınız." };
  }

  try {
    const existing = await prisma.review.findFirst({
      where: {
        userId: session.user.id,
        productId: data.productId,
      },
    });

    if (existing) {
      await prisma.review.update({
        where: { id: existing.id },
        data: {
          rating: data.rating,
          comment: data.comment.trim(),
          isApproved: false, // Moderation check
        },
      });
    } else {
      await prisma.review.create({
        data: {
          userId: session.user.id,
          productId: data.productId,
          rating: data.rating,
          comment: data.comment.trim(),
          isApproved: false,
        },
      });
    }

    revalidatePath("/hesabim/degerlendirmeler");
    return { success: true };
  } catch (error) {
    console.error("Review submit error:", error);
    return { success: false, error: "Değerlendirme kaydedilirken bir hata oluştu." };
  }
}
