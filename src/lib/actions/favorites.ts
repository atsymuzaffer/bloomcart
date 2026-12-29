"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getProductCardsBySlugs } from "@/lib/data/catalog";

export async function toggleFavoriteAction(slug: string): Promise<void> {
  const session = await auth();
  if (!session?.user) return;
  const product = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  if (!product) return;

  const key = { userId: session.user.id, productId: product.id };
  const { count } = await prisma.wishlistItem.deleteMany({ where: key });
  if (count === 0) await prisma.wishlistItem.createMany({ data: [key], skipDuplicates: true });
  revalidatePath("/", "layout");
}

export async function mergeFavorites(slugs: string[]): Promise<void> {
  const session = await auth();
  if (!session?.user || !Array.isArray(slugs)) return;
  const products = await prisma.product.findMany({
    where: { slug: { in: slugs.slice(0, 100).map(String) } },
    select: { id: true },
  });
  await prisma.wishlistItem.createMany({
    data: products.map((product) => ({ userId: session.user.id, productId: product.id })),
    skipDuplicates: true,
  });
  revalidatePath("/", "layout");
}

/** Giriş yapılmamışsa null. */
export async function getUserFavorites(): Promise<string[] | null> {
  const session = await auth();
  if (!session?.user) return null;
  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { product: { select: { slug: true } } },
  });
  return items.map((item) => item.product.slug);
}

export async function getFavoriteCards(slugs: string[]) {
  return getProductCardsBySlugs(Array.isArray(slugs) ? slugs.map(String) : []);
}
