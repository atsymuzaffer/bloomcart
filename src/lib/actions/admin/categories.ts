"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Yetkisiz erişim");
  }
}

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80),
  parentId: z.string().optional(),
  order: z.number().int().min(0),
  // Carousel thumbnail görseli
  image: z.string().url().optional().or(z.literal("")),
  // Kategori sayfası hero banner
  bannerImage: z.string().url().optional().or(z.literal("")),
  mobileBannerImage: z.string().url().optional().or(z.literal("")),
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
    await requireAdmin();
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
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Bilinmeyen bir hata oluştu" };
  }
}

export async function deleteCategory(categoryId: string) {
  await requireAdmin();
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
  return { success: true };
}

