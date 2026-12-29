"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { imageUrlSchema, slugSchema } from "@/lib/validation";
import { actionError } from "@/lib/action-error";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(80),
  slug: slugSchema,
  parentId: z.string().optional(),
  order: z.number().int().min(0),
  // Carousel thumbnail görseli
  image: imageUrlSchema.optional().or(z.literal("")),
  // Kategori sayfası hero banner
  bannerImage: imageUrlSchema.optional().or(z.literal("")),
  mobileBannerImage: imageUrlSchema.optional().or(z.literal("")),
  // Ana sayfa promosyon
  showOnHomepage: z.boolean().optional(),
  homepageOrder: z.number().int().min(0).optional(),
  homepageSize: z.enum(["LARGE", "MEDIUM", "SMALL"]).optional(),
  // Ana menü gösterimi
  showInMainNav: z.boolean().optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export async function upsertCategory(input: CategoryInput) {
  try {
    const actor = await requirePermission(input.id ? "categories.edit" : "categories.create");
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ') };
    }
    const data = parsed.data;

    if (data.id && data.parentId) {
      if (data.id === data.parentId) {
        return { success: false, error: "Bir kategori kendisinin üst kategorisi olamaz." };
      }
      let currentParentId: string | null = data.parentId;
      while (currentParentId) {
        if (currentParentId === data.id) {
          return {
            success: false,
            error: "Döngüsel kategori ebeveyni seçilemez (bir kategori kendi alt kategorisinin altına taşınamaz).",
          };
        }
        const parentCat: { parentId: string | null } | null = await prisma.category.findUnique({
          where: { id: currentParentId },
          select: { parentId: true },
        });
        currentParentId = parentCat?.parentId ?? null;
      }
    }

    const commonData = {
      name: data.name,
      slug: data.slug,
      parentId: data.parentId || null,
      order: data.order,
      image: data.image || null,
      bannerImage: data.bannerImage || null,
      mobileBannerImage: data.mobileBannerImage || null,
      showOnHomepage: data.showOnHomepage ?? false,
      homepageOrder: data.homepageOrder ?? 0,
      homepageSize: data.homepageSize ?? "MEDIUM",
      showInMainNav: data.showInMainNav ?? false,
    };

    if (data.id) {
      await prisma.category.update({
        where: { id: data.id },
        data: commonData,
      });
    } else {
      await prisma.category.create({ data: commonData });
    }

    revalidatePath("/admin/kategoriler");
    revalidatePath("/");
    revalidatePath("/kategori");
    await logAdminAction(actor, "UPSERT_CATEGORY", "Category", input.id, { name: input.name });
    return { success: true };
  } catch (error) {
    return { success: false, error: actionError(error) };
  }
}

export async function deleteCategory(categoryId: string) {
  const actor = await requirePermission("categories.delete");
  try {
    await prisma.category.delete({ where: { id: categoryId } });
  } catch {
    return {
      success: false,
      error: "Bu kategoriye ait ürünler veya alt kategoriler olduğu için silinemiyor.",
    };
  }
  revalidatePath("/admin/kategoriler");
  revalidatePath("/");
  await logAdminAction(actor, "DELETE_CATEGORY", "Category", categoryId);
  return { success: true };
}

