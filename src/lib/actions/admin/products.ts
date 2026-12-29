"use server";

import { z } from "zod";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { notifyStockAlerts } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { imageUrlSchema, slugSchema } from "@/lib/validation";
import { actionError } from "@/lib/action-error";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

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
  slug: slugSchema,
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
  images: z.array(imageUrlSchema),
  variants: z.array(variantSchema).min(1),
  addonIds: z.array(z.string()).optional(),
});

export type ProductFormInput = z.infer<typeof productSchema>;

export async function upsertProduct(input: ProductFormInput) {
  try {
    const actor = await requirePermission(input.id ? "products.edit" : "products.create");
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
            where: { id: variant.id, productId: data.id },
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

    after(() => notifyStockAlerts());
    revalidatePath("/admin/urunler");
    revalidatePath(`/admin/urunler/${data.id}`);
    await logAdminAction(actor, "UPSERT_PRODUCT", "Product", input.id, { name: input.name });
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
    await logAdminAction(actor, "UPSERT_PRODUCT", "Product", input.id, { name: input.name });
    return { success: true, id: created.id };
  } catch (error) {
    return { success: false, error: actionError(error) };
  }
}

export async function deleteProduct(productId: string) {
  const actor = await requirePermission("products.delete");
  // Satılmış ürün silinirse raporlar ve yorumlar kaybolur
  if (await prisma.orderItem.count({ where: { productId } })) {
    return {
      success: false,
      error: "Bu ürünün siparişleri olduğu için silinemez. Satıştan kaldırmak için pasife alın.",
    };
  }
  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/admin/urunler");
  await logAdminAction(actor, "DELETE_PRODUCT", "Product", productId);
  return { success: true };
}

/** Stoğa ekler ya da eksiltir. Göreli değişiklik, aynı anda gelen siparişin düştüğü stoğu ezmez. */
export async function addVariantStock(variantId: string, amount: number): Promise<{ success: boolean; error?: string }> {
  const actor = await requirePermission("products.edit");
  if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 100_000) return { success: false, error: "Tam sayı yazın." };
  const { count } = await prisma.productVariant.updateMany({
    where: { id: variantId, ...(amount < 0 ? { stock: { gte: -amount } } : {}) },
    data: { stock: { increment: amount } },
  });
  if (count === 0) return { success: false, error: "Stok sıfırın altına inemez." };
  if (amount > 0) after(() => notifyStockAlerts());
  await logAdminAction(actor, "UPDATE_STOCK", "Product", variantId, { amount });
  revalidatePath("/admin/stok");
  return { success: true };
}
