import { siteUrl } from "@/lib/site";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/catalog";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductGrid } from "@/components/shared/product-grid";
import type { ProductCardData } from "@/components/shared/product-card";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

import { ProductJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const title = product.seoTitle ?? `${product.name} | Florist Commerce`;
  const description = product.seoDescription ?? product.description;
  const mainImage = product.images[0]?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: mainImage ? [{ url: mainImage, alt: product.name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: mainImage ? [mainImage] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.isActive) notFound();

  const session = await auth();
  const favorite = session?.user
    ? await prisma.wishlistItem.findUnique({
        where: { userId_productId: { userId: session.user.id, productId: product.id } },
      })
    : null;

  const related = await getRelatedProducts(product.categoryId, product.id, 4);
  const relatedCards: ProductCardData[] = related
    .filter((p) => p.variants.length > 0)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      price: Number(p.variants[0].price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      image: p.images[0]?.url ?? null,
      variantId: p.variants[0].id,
      variantLabel: p.variants[0].label ?? p.variants[0].size,
    }));

  // Kategori ağacı üst ebeveynlerini (ancestors) bul
  const categoryIds = [product.categoryId];
  let currentCatId: string | null = product.categoryId;
  while (currentCatId) {
    const parentCat: { parentId: string | null } | null = await prisma.category.findUnique({
      where: { id: currentCatId },
      select: { parentId: true },
    });
    if (parentCat?.parentId) {
      categoryIds.push(parentCat.parentId);
      currentCatId = parentCat.parentId;
    } else {
      currentCatId = null;
    }
  }

  // Akıllı Kapsam Sorgusu:
  // 1. Tüm sitede geçerli (ALL) olanlar
  // 2. Bu ürünün kategorisine veya herhangi bir üst ebeveyn kategorisine atanmış olanlar (CATEGORY)
  // 3. Doğrudan bu ürüne özel atanmış olanlar (PRODUCT)
  const matchingAddons = await prisma.addon.findMany({
    where: {
      isActive: true,
      OR: [
        { targetType: "ALL" },
        {
          targetType: "CATEGORY",
          categories: {
            some: {
              categoryId: { in: categoryIds },
            },
          },
        },
        {
          targetType: "PRODUCT",
          products: {
            some: {
              productId: product.id,
            },
          },
        },
      ],
    },
    orderBy: { createdAt: "asc" },
  });

  const addons = matchingAddons.map((a) => ({
    id: a.id,
    name: a.name,
    price: Number(a.price),
    image: a.image,
  }));

  const baseUrl = siteUrl;
  const mainPrice = product.variants[0] ? Number(product.variants[0].price) : Number(product.basePrice);

  return (
    <>
      <ProductJsonLd
        name={product.name}
        description={product.description}
        images={product.images.map((i) => i.url)}
        price={mainPrice}
        sku={product.sku || product.variants[0]?.sku}
        url={`${baseUrl}/urun/${product.slug}`}
        ratingValue={Number(product.avgRating)}
        reviewCount={product.reviewCount}
        inStock={product.variants.some((v) => v.stock > 0)}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: baseUrl },
          { name: product.category.name, url: `${baseUrl}/kategori/${product.category.slug}` },
          { name: product.name, url: `${baseUrl}/urun/${product.slug}` },
        ]}
      />
      <ProductDetail
        product={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          description: product.description,
          compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
          careInstructions: product.careInstructions,
          images: product.images.map((img) => ({ url: img.url, alt: img.alt })),
          variants: product.variants.map((v) => ({
            id: v.id,
            label: v.label ?? v.size,
            price: Number(v.price),
            stock: v.stock,
            includesVase: v.includesVase,
          })),
          avgRating: Number(product.avgRating),
          reviewCount: product.reviewCount,
          categoryName: product.category.name,
          isFavorited: Boolean(favorite),
          isAuthenticated: Boolean(session?.user),
          addons,
        }}
      />

      {product.reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-heading text-2xl font-semibold">
            Müşteri Yorumları
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {product.reviews.map((review) => (
              <div key={review.id} className="rounded-2xl border border-border/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {review.user.name ?? "Anonim"}
                  </p>
                  <span className="text-sm text-gold">{"★".repeat(review.rating)}</span>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {review.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {relatedCards.length > 0 && (
        <section className="bg-secondary/30 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 font-heading text-2xl font-semibold">
              Benzer Ürünler
            </h2>
            <ProductGrid products={relatedCards} />
          </div>
        </section>
      )}
    </>
  );
}
