"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

export async function uploadMedia(data: { url: string; altText?: string; folder?: string }) {
  const actor = await requirePermission("cms.edit");

  const newMedia = await prisma.mediaAsset.create({
    data: {
      url: data.url,
      altText: data.altText,
      folder: data.folder,
    },
  });

  revalidatePath("/admin/icerik/medya");
  await logAdminAction(actor, "UPLOAD_MEDIA", "MediaAsset", null);
  return { success: true, media: newMedia };
}

export async function deleteMedia(id: string) {
  const actor = await requirePermission("cms.delete");

  await prisma.mediaAsset.delete({ where: { id } });

  revalidatePath("/admin/icerik/medya");
  await logAdminAction(actor, "DELETE_MEDIA", "MediaAsset", id);
  return { success: true };
}

export async function updateMediaAltText(id: string, altText: string) {
  const actor = await requirePermission("cms.edit");

  await prisma.mediaAsset.update({
    where: { id },
    data: { altText },
  });

  revalidatePath("/admin/icerik/medya");
  await logAdminAction(actor, "UPDATE_MEDIA_ALT_TEXT", "MediaAsset", id);
  return { success: true };
}

export async function getMediaAssets() {
  await requirePermission(["cms.view", "banners.edit", "products.edit", "categories.edit", "addons.edit", "settings.edit"]);
  return await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" }
  });
}
