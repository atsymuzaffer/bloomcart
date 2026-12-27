"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function toggleFavoriteAction(slug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Unauthorized" };
  }

  const userId = session.user.id;

  const product = await prisma.product.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!product) {
    return { success: false, message: "Product not found" };
  }

  const existing = await prisma.wishlistItem.findFirst({
    where: {
      userId,
      productId: product.id,
    },
  });

  if (existing) {
    await prisma.wishlistItem.delete({
      where: { id: existing.id },
    });
  } else {
    await prisma.wishlistItem.create({
      data: {
        userId,
        productId: product.id,
      },
    });
  }

  revalidatePath("/", "layout");
  revalidatePath("/favoriler");
  return { success: true };
}

export async function getUserFavorites(): Promise<string[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: { product: { select: { slug: true } } },
  });

  return items.map((item) => item.product.slug);
}
