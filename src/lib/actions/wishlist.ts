"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export interface WishlistToggleResult {
  success: boolean;
  isFavorited?: boolean;
  error?: string;
}

export async function toggleWishlist(productId: string): Promise<WishlistToggleResult> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "unauthenticated" };
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.user.id, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    revalidatePath("/favoriler");
    return { success: true, isFavorited: false };
  }

  await prisma.wishlistItem.create({
    data: { userId: session.user.id, productId },
  });
  revalidatePath("/favoriler");
  return { success: true, isFavorited: true };
}

export async function removeWishlistItem(productId: string) {
  const session = await auth();
  if (!session?.user) return { success: false };

  await prisma.wishlistItem.deleteMany({
    where: { userId: session.user.id, productId },
  });
  revalidatePath("/favoriler");
  return { success: true };
}
