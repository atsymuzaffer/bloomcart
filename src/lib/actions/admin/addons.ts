"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

export async function getAddons() {
  await requirePermission(["addons.view", "products.view"]);
  return await prisma.addon.findMany({
    include: {
      categories: {
        include: {
          category: {
            select: { id: true, name: true, slug: true, parentId: true },
          },
        },
      },
      products: {
        include: {
          product: {
            select: { id: true, name: true, slug: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function upsertAddon(data: {
  id?: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  isActive?: boolean;
  targetType?: "ALL" | "CATEGORY" | "PRODUCT";
  categoryIds?: string[];
  productIds?: string[];
}) {
  const actor = await requirePermission(data.id ? "addons.edit" : "addons.create");

  if (data.name.trim().length < 2) return { success: false, error: "Ekstra adını yazın." };
  if (!Number.isFinite(data.price) || data.price <= 0) return { success: false, error: "Fiyat sıfırdan büyük olmalı." };

  const targetType = data.targetType || "ALL";
  const categoryIds = data.categoryIds || [];
  const productIds = data.productIds || [];

  let addonId = data.id;

  if (addonId) {
    await prisma.addon.update({
      where: { id: addonId },
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        image: data.image,
        isActive: data.isActive ?? true,
        targetType,
      },
    });
  } else {
    const created = await prisma.addon.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        image: data.image,
        isActive: data.isActive ?? true,
        targetType,
      },
    });
    addonId = created.id;
  }

  // Kategori ve Ürün İlişkilerini Güncelle
  // 1. Önce eski ilişkileri temizle
  await prisma.categoryAddon.deleteMany({ where: { addonId } });
  await prisma.productAddon.deleteMany({ where: { addonId } });

  // 2. Kapsama göre yeni ilişkileri ekle
  if (targetType === "CATEGORY" && categoryIds.length > 0) {
    await prisma.categoryAddon.createMany({
      data: categoryIds.map((categoryId) => ({
        addonId: addonId!,
        categoryId,
      })),
      skipDuplicates: true,
    });
  } else if (targetType === "PRODUCT" && productIds.length > 0) {
    await prisma.productAddon.createMany({
      data: productIds.map((productId) => ({
        addonId: addonId!,
        productId,
      })),
      skipDuplicates: true,
    });
  }

  revalidatePath("/admin/ekstralar");
  revalidatePath("/urun/[slug]", "page");
  await logAdminAction(actor, "UPSERT_ADDON", "Addon", addonId, { name: data.name });
  return { success: true };
}

export async function deleteAddon(id: string) {
  const actor = await requirePermission("addons.delete");
  await prisma.addon.delete({ where: { id } });
  revalidatePath("/admin/ekstralar");
  revalidatePath("/urun/[slug]", "page");
  await logAdminAction(actor, "DELETE_ADDON", "Addon", id);
  return { success: true };
}
