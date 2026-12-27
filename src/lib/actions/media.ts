"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Yetkisiz işlem.");
  }
}

export async function uploadMedia(data: { url: string; altText?: string; folder?: string }) {
  await requireAdmin();

  const newMedia = await prisma.mediaAsset.create({
    data: {
      url: data.url,
      altText: data.altText,
      folder: data.folder,
    },
  });

  revalidatePath("/admin/icerik/medya");
  return { success: true, media: newMedia };
}

export async function deleteMedia(id: string) {
  await requireAdmin();

  await prisma.mediaAsset.delete({ where: { id } });

  revalidatePath("/admin/icerik/medya");
  return { success: true };
}

export async function updateMediaAltText(id: string, altText: string) {
  await requireAdmin();

  await prisma.mediaAsset.update({
    where: { id },
    data: { altText },
  });

  revalidatePath("/admin/icerik/medya");
  return { success: true };
}

export async function getMediaAssets() {
  await requireAdmin();
  return await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" }
  });
}
