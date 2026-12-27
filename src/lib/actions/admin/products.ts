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

const variantSchema = z.object({
  id: z.string().optional(),
  size: z.enum(["SMALL", "MEDIUM", "LARGE", "CUSTOM"]),
  label: z.string().max(60).optional(),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  includesVase: z.boolean(),
});

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(160),
  description: z.string().min(10),
  categoryId: z.string().min(1),
  basePrice: z.number().positive().optional(),
  compareAtPrice: z.number().positive().nullable().optional(),
  careInstructions: z.string().nullable().optional(),
  occasionTags: z.union([z.string(), z.array(z.string())]).default([]),
  flowerTypeTags: z.union([z.string(), z.array(z.string())]).default([]),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  showOnHomepage: z.boolean().default(false),
  homepageOrder: z.number().int().default(0),
  images: z.array(z.string()),
  variants: z.array(variantSchema).min(1),
  addonIds: z.array(z.string()).optional(),
});

export type ProductFormInput = z.infer<typeof productSchema>;

export async function upsertProduct(input: ProductFormInput) {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ') };
    }
    
    const data = parsed.data;

  const basePrice = Math.min(...data.variants.map((v) => v.price));
  const occasionTags = Array.isArray(data.occasionTags)
    ? data.occasionTags
    : typeof data.occasionTags === "string"
      ? data.occasionTags.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
  const flowerTypeTags = Array.isArray(data.flowerTypeTags)
    ? data.flowerTypeTags
    : typeof data.flowerTypeTags === "string"
      ? data.flowerTypeTags.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

  if (data.id) {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: data.id },
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          categoryId: data.categoryId,
          basePrice,
          compareAtPrice: data.compareAtPrice ?? null,
          careInstructions: data.careInstructions,
          occasionTags,
          flowerTypeTags,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          showOnHomepage: data.showOnHomepage,
          homepageOrder: data.homepageOrder,
        }
      });
      
      // Update images
      await tx.productImage.deleteMany({ where: { productId: data.id } });
      if (data.images.length > 0) {
        await tx.productImage.createMany({
          data: data.images.map((url, idx) => ({
            productId: data.id as string,
            url,
            order: idx
          }))
        });
      }

      // Update addons
      await tx.productAddon.deleteMany({ where: { productId: data.id } });
      if (data.addonIds && data.addonIds.length > 0) {
        await tx.productAddon.createMany({
          data: data.addonIds.map(addonId => ({
            productId: data.id as string,
            addonId
          }))
        });
      }

      const existingVariantIds = data.variants.filter((v) => v.id).map((v) => v.id!);
      await tx.productVariant.deleteMany({
        where: { productId: data.id, id: { notIn: existingVariantIds } },
      });

      for (const variant of data.variants) {
        if (variant.id) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: {
              size: variant.size,
              label: variant.label,
              price: variant.price,
              stock: variant.stock,
              includesVase: variant.includesVase,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: data.id!,
              size: variant.size,
              label: variant.label,
              price: variant.price,
              stock: variant.stock,
              includesVase: variant.includesVase,
            },
          });
        }
      }
    });

    revalidatePath("/admin/urunler");
    revalidatePath(`/admin/urunler/${data.id}`);
    return { success: true, id: data.id };
  }

  const created = await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      categoryId: data.categoryId,
      basePrice,
      compareAtPrice: data.compareAtPrice ?? null,
      careInstructions: data.careInstructions,
      occasionTags,
      flowerTypeTags,
      isActive: data.isActive,
      isFeatured: data.isFeatured,
      showOnHomepage: data.showOnHomepage,
      homepageOrder: data.homepageOrder,
      images: { create: data.images.map((url, order) => ({ url, order })) },
      variants: {
        create: data.variants.map((v) => ({
          size: v.size,
          label: v.label,
          price: v.price,
          stock: v.stock,
          includesVase: v.includesVase,
        })),
      },
      addons: data.addonIds && data.addonIds.length > 0 ? {
        create: data.addonIds.map(addonId => ({
          addonId
        }))
      } : undefined,
    },
  });

    revalidatePath("/admin/urunler");
    return { success: true, id: created.id };
  } catch (err: any) {
    return { success: false, error: err.message || "Bilinmeyen bir hata oluştu" };
  }
}

export async function deleteProduct(productId: string) {
  await requireAdmin();
  try {
    await prisma.product.delete({ where: { id: productId } });
  } catch {
    return {
      success: false,
      error: "Bu ürüne ait sipariş kayıtları olduğu için silinemiyor. Bunun yerine pasife alabilirsiniz.",
    };
  }
  revalidatePath("/admin/urunler");
  return { success: true };
}
