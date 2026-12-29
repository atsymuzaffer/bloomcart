"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

export async function createGiftNoteTemplate(data: {
  category: string;
  title: string;
  message: string;
  order?: number;
}) {
  const actor = await requirePermission("cms.create");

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
  await logAdminAction(actor, "CREATE_GIFT_NOTE_TEMPLATE", "GiftNoteTemplate", null);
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
  const actor = await requirePermission("cms.edit");

  const updated = await prisma.giftNoteTemplate.update({
    where: { id },
    data,
  });

  revalidatePath("/admin/cms/kart-notlari");
  revalidatePath("/checkout/tesekkurler");
  await logAdminAction(actor, "UPDATE_GIFT_NOTE_TEMPLATE", "GiftNoteTemplate", id);
  return { success: true, item: updated };
}

export async function deleteGiftNoteTemplate(id: string) {
  const actor = await requirePermission("cms.delete");

  await prisma.giftNoteTemplate.delete({
    where: { id },
  });

  revalidatePath("/admin/cms/kart-notlari");
  revalidatePath("/checkout/tesekkurler");
  await logAdminAction(actor, "DELETE_GIFT_NOTE_TEMPLATE", "GiftNoteTemplate", id);
  return { success: true };
}
