"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Yönetici yetkisi gereklidir.");
  }
  return session;
}

export async function createGiftNoteTemplate(data: {
  category: string;
  title: string;
  message: string;
  order?: number;
}) {
  await requireAdmin();

  if (!data.category || !data.title || !data.message) {
    return { success: false, error: "Tüm alanları doldurun." };
  }

  const created = await prisma.giftNoteTemplate.create({
    data: {
      category: data.category.trim(),
      title: data.title.trim(),
      message: data.message.trim(),
      order: data.order ?? 0,
      isActive: true,
    },
  });

  revalidatePath("/admin/cms/kart-notlari");
  revalidatePath("/checkout/tesekkurler");
  return { success: true, item: created };
}

export async function updateGiftNoteTemplate(
  id: string,
  data: {
    category?: string;
    title?: string;
    message?: string;
    isActive?: boolean;
    order?: number;
  }
) {
  await requireAdmin();

  const updated = await prisma.giftNoteTemplate.update({
    where: { id },
    data,
  });

  revalidatePath("/admin/cms/kart-notlari");
  revalidatePath("/checkout/tesekkurler");
  return { success: true, item: updated };
}

export async function deleteGiftNoteTemplate(id: string) {
  await requireAdmin();

  await prisma.giftNoteTemplate.delete({
    where: { id },
  });

  revalidatePath("/admin/cms/kart-notlari");
  revalidatePath("/checkout/tesekkurler");
  return { success: true };
}
