import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const getCategories = cache(() => {
  return prisma.category.findMany({
    where: { parentId: null },
    orderBy: { order: "asc" },
    include: {
      children: {
        orderBy: { order: "asc" },
        include: {
          children: { orderBy: { order: "asc" } },
        },
      },
    },
  });
});

export function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    include: {
      children: { orderBy: { order: "asc" } },
      parent: {
        include: {
          parent: true,
        },
      },
    },
  });
}

export function getFeaturedProducts(take = 8) {
  return prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    take,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
  });
}

export function getLatestProducts(take = 15) {
  return prisma.product.findMany({
    where: { isActive: true },
    take,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
  });
}

/**
 * Ana sayfada gösterilmek üzere işaretlenmiş kategorileri döndürür.
 * Admin panelinde showOnHomepage=true yapılmış ve bannerImage set edilmiş olanlar.
 */
export const getHomepageCategories = cache(() => {
  return prisma.category.findMany({
    where: { showOnHomepage: true },
    orderBy: { homepageOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      image: true,
      bannerImage: true,
      mobileBannerImage: true,
      homepageSize: true,
    },
  });
});

async function getDescendantCategoryIds(categoryId: string): Promise<string[]> {
  const children = await prisma.category.findMany({
    where: { parentId: categoryId },
    select: { id: true },
  });
  if (children.length === 0) return [];
  const childIds = children.map((c) => c.id);
  const grandchildPromises = childIds.map((id) => getDescendantCategoryIds(id));
  const grandchildIds = (await Promise.all(grandchildPromises)).flat();
  return [...childIds, ...grandchildIds];
}

export const getHomepageProducts = cache(() => {
  return prisma.product.findMany({
    where: { isActive: true, showOnHomepage: true },
    orderBy: { homepageOrder: "asc" },
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
  });
});

export async function getProductsByCategorySlug(
  slug: string,
  options?: { sort?: "price-asc" | "price-desc" | "newest" }
) {
  const targetCategory = await prisma.category.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!targetCategory) return [];

  const descendantIds = await getDescendantCategoryIds(targetCategory.id);
  const allCategoryIds = [targetCategory.id, ...descendantIds];

  const orderBy =
    options?.sort === "price-asc"
      ? { basePrice: "asc" as const }
      : options?.sort === "price-desc"
        ? { basePrice: "desc" as const }
        : { createdAt: "desc" as const };

  return prisma.product.findMany({
    where: {
      isActive: true,
      categoryId: { in: allCategoryIds },
    },
    orderBy,
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
  });
}

export function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
      variants: { orderBy: { price: "asc" } },
      category: {
        include: {
          parent: true,
        },
      },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { user: { select: { name: true } } },
      },
    },
  });
}

export async function getProductsBySlugs(slugs: string[]) {
  if (!slugs || slugs.length === 0) return [];
  
  const products = await prisma.product.findMany({
    where: {
      slug: { in: slugs },
      isActive: true,
    },
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    categoryId: p.categoryId,
    basePrice: Number(p.basePrice),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    sku: p.sku,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    careInstructions: p.careInstructions,
    occasionTags: p.occasionTags,
    flowerTypeTags: p.flowerTypeTags,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    avgRating: Number(p.avgRating),
    reviewCount: p.reviewCount,
    showOnHomepage: p.showOnHomepage,
    homepageOrder: p.homepageOrder,
    images: p.images.map((img) => ({ url: img.url, order: img.order })),
    variants: p.variants.map((v) => ({
      id: v.id,
      size: v.size,
      label: v.label,
      sku: v.sku,
      price: Number(v.price),
      stock: v.stock,
      includesVase: v.includesVase,
    })),
    category: p.category,
  }));
}

export async function getRelatedProducts(categoryId: string, excludeId: string, take = 4) {
  return prisma.product.findMany({
    where: {
      categoryId,
      isActive: true,
      id: { not: excludeId },
    },
    take,
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
    },
  });
}

export async function getApprovedReviews(take = 6) {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: true },
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true } },
        product: { select: { name: true } },
      },
    });

    return reviews.map((r) => ({
      id: r.id,
      userName: r.user?.name || "Değerli Müşterimiz",
      rating: r.rating,
      comment: r.comment,
      productName: r.product?.name,
      createdAt: r.createdAt.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
      }),
    }));
  } catch (error) {
    console.error("Reviews fetch error:", error);
    return [];
  }
}

