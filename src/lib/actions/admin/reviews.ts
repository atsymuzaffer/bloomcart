"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";
import { recalculateRating } from "@/lib/reviews";

export async function setReviewApproval(id: string, isApproved: boolean) {
  const actor = await requirePermission("reviews.moderate");
  const review = await prisma.review.update({ where: { id }, data: { isApproved }, include: { product: true } });
  await recalculateRating(review.productId);
  await logAdminAction(actor, isApproved ? "APPROVE_REVIEW" : "HIDE_REVIEW", "Review", id);
  revalidatePath("/admin/yorumlar");
  revalidatePath(`/urun/${review.product.slug}`);
  return { success: true };
}

export async function deleteReview(id: string) {
  const actor = await requirePermission("reviews.moderate");
  const review = await prisma.review.delete({ where: { id } });
  await recalculateRating(review.productId);
  await logAdminAction(actor, "DELETE_REVIEW", "Review", id);
  revalidatePath("/admin/yorumlar");
  return { success: true };
}
