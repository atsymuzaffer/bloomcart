import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

const SIZE_LABELS: Record<string, string> = { SMALL: "Küçük", MEDIUM: "Orta", LARGE: "Büyük", CUSTOM: "Özel" };

/** Alt kategorileriyle birlikte üst düzey kategoriler; menülerde kullanılır. */
export const getCategories = cache(() =>
  prisma.category.findMany({
    where: { parentId: null },
    orderBy: { order: "asc" },
    include: {
      children: {
        orderBy: { order: "asc" },
        include: { children: { orderBy: { order: "asc" } } },
      },
    },
  })
);

export const OCCASION_ROOT = "gonderim-amaci";

export const getCategoryBySlug = cache((slug: string) =>
  prisma.category.findUnique({
    where: { slug },
    include: {
      children: { orderBy: { order: "asc" } },
      parent: { include: { parent: true, children: { orderBy: { order: "asc" } } } },
    },
  })
);

/** Panelde "Ana sayfada göster" işaretli kategoriler. */
export const getHomepageCategories = cache(() =>
  prisma.category.findMany({ where: { showOnHomepage: true }, orderBy: { homepageOrder: "asc" } })
);

// ---------------------------------------------------------------------------
// Ürün kartları
// ---------------------------------------------------------------------------

const cardInclude = {
  images: { orderBy: { order: "asc" }, take: 1 },
  variants: { orderBy: { price: "asc" } },
} satisfies Prisma.ProductInclude;

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export interface VariantOption {
  id: string;
  label: string;
  price: number;
  stock: number;
  includesVase: boolean;
}

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  inStock: boolean;
  rating: number;
  reviewCount: number;
  variants: VariantOption[];
}

export const toVariantOption = (v: CardRow["variants"][number]): VariantOption => ({
  id: v.id,
  label: v.label || SIZE_LABELS[v.size] || v.size,
  price: Number(v.price),
  stock: v.stock,
  includesVase: v.includesVase,
});

function toCard(product: CardRow): ProductCardData {
  const variants = product.variants.map(toVariantOption);
  const price = variants[0]?.price ?? Number(product.basePrice);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    image: product.images[0]?.url ?? null,
    price,
    compareAtPrice: compareAt && compareAt > price ? compareAt : null,
    inStock: variants.some((v) => v.stock > 0),
    rating: Number(product.avgRating),
    reviewCount: product.reviewCount,
    variants,
  };
}

// Varyantı olmayan ürün satılamaz, vitrine çıkmaz
const sellable = { isActive: true, variants: { some: {} } } satisfies Prisma.ProductWhereInput;

export const getHomepageProducts = cache(async () => {
  const rows = await prisma.product.findMany({
    where: { ...sellable, showOnHomepage: true },
    orderBy: { homepageOrder: "asc" },
    take: 24,
    include: cardInclude,
  });
  return rows.map(toCard);
});

export async function getProductCardsBySlugs(slugs: string[]): Promise<ProductCardData[]> {
  if (slugs.length === 0) return [];
  const rows = await prisma.product.findMany({
    where: { ...sellable, slug: { in: slugs.slice(0, 200) } },
    include: cardInclude,
  });
  const cards = new Map(rows.map((row) => [row.slug, toCard(row)]));
  return slugs.flatMap((slug) => cards.get(slug) ?? []);
}

/** Önce aynı kategoriden, yetmezse diğer kategorilerden ürünler. */
export async function getRelatedProducts(categoryId: string, excludeId: string, take = 4) {
  const query = (where: Prisma.ProductWhereInput, limit: number) =>
    prisma.product.findMany({
      where: { ...sellable, ...where },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: cardInclude,
    });
  const same = await query({ categoryId, id: { not: excludeId } }, take);
  const others =
    same.length < take ? await query({ categoryId: { not: categoryId }, id: { not: excludeId } }, take - same.length) : [];
  return [...same, ...others].map(toCard);
}

// ---------------------------------------------------------------------------
// Liste: kategori, arama ve indirim sayfaları
// ---------------------------------------------------------------------------

export const SORT_OPTIONS = {
  onerilen: "Önerilen",
  "cok-satan": "Çok satanlar",
  yeni: "En yeniler",
  "fiyat-artan": "Fiyat: düşükten yükseğe",
  "fiyat-azalan": "Fiyat: yüksekten düşüğe",
} as const;

export type SortKey = keyof typeof SORT_OPTIONS;
export const PAGE_SIZE = 24;

export interface ProductFilters {
  sort: SortKey;
  min?: number;
  max?: number;
  flowers: string[];
  inStock: boolean;
  page: number;
}

type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseProductFilters(params: RawSearchParams): ProductFilters {
  const one = (key: string) => (Array.isArray(params[key]) ? params[key][0] : params[key]);
  const amount = (key: string) => {
    const value = Number(one(key));
    return one(key) && Number.isFinite(value) && value >= 0 ? value : undefined;
  };
  const sort = one("sirala") ?? "";
  return {
    sort: Object.hasOwn(SORT_OPTIONS, sort) ? (sort as SortKey) : "onerilen",
    min: amount("min"),
    max: amount("max"),
    flowers: [params.cicek ?? []].flat().slice(0, 20),
    inStock: one("stok") === "1",
    page: Math.max(1, Math.floor(Number(one("sayfa")) || 1)),
  };
}

/** Kategorinin ve tüm alt kategorilerinin ürünleri; gönderim amaçları etiketle de eşleşir. */
export async function getCategoryWhere(category: { id: string; name: string; slug: string }): Promise<Prisma.ProductWhereInput> {
  const all = await prisma.category.findMany({ select: { id: true, parentId: true } });
  const ids = [category.id];
  for (let i = 0; i < ids.length; i++) {
    ids.push(...all.filter((c) => c.parentId === ids[i] && !ids.includes(c.id)).map((c) => c.id));
  }
  return {
    OR: [
      { categoryId: { in: ids } },
      { occasionTags: { hasSome: [category.name, category.slug, category.name.toLocaleLowerCase("tr-TR")] } },
    ],
  };
}

export function getSearchWhere(query: string): Prisma.ProductWhereInput {
  const words = query.trim().slice(0, 80).split(/\s+/).filter(Boolean).slice(0, 6);
  return {
    AND: words.map((word) => {
      // Postgres "İ/ı" harflerini eşleştirmez; Türkçe küçük harfli hâli de aranır
      const forms = [...new Set([word, word.toLocaleLowerCase("tr-TR"), word.toLocaleUpperCase("tr-TR")])];
      const capitalized = word.charAt(0).toLocaleUpperCase("tr-TR") + word.slice(1).toLocaleLowerCase("tr-TR");
      return {
        OR: [
          ...forms.flatMap((form) => [
            { name: { contains: form, mode: "insensitive" as const } },
            { description: { contains: form, mode: "insensitive" as const } },
            { category: { name: { contains: form, mode: "insensitive" as const } } },
          ]),
          { flowerTypeTags: { has: capitalized } },
          { occasionTags: { has: capitalized } },
        ],
      };
    }),
  };
}

/**
 * Sıralama ve fiyat filtresi en ucuz varyanta göredir; bu yüzden liste bellekte süzülür.
 * Birkaç bin ürüne kadar yeterli, sonrasında en düşük fiyat ürün satırında tutulmalı.
 */
export async function listProducts(where: Prisma.ProductWhereInput, filters: ProductFilters, onSaleOnly = false) {
  const found = await prisma.product.findMany({
    where: { AND: [sellable, where] },
    orderBy: [{ isFeatured: "desc" }, { homepageOrder: "asc" }, { createdAt: "desc" }],
    include: { ...cardInclude, _count: { select: { orderItems: true } } },
  });

  const rows = onSaleOnly ? found.filter((row) => toCard(row).compareAtPrice !== null) : found;
  const flowerOptions = [...new Set(rows.flatMap((row) => row.flowerTypeTags))].sort((a, b) => a.localeCompare(b, "tr"));
  const items = rows
    .map((row) => ({ row, card: toCard(row) }))
    .filter(
      ({ row, card }) =>
        (filters.min === undefined || card.price >= filters.min) &&
        (filters.max === undefined || card.price <= filters.max) &&
        (!filters.inStock || card.inStock) &&
        (filters.flowers.length === 0 || filters.flowers.some((flower) => row.flowerTypeTags.includes(flower)))
    );

  type Item = (typeof items)[number];
  const compare: Record<SortKey, ((a: Item, b: Item) => number) | null> = {
    onerilen: null,
    "cok-satan": (a, b) => b.row._count.orderItems - a.row._count.orderItems,
    yeni: (a, b) => b.row.createdAt.getTime() - a.row.createdAt.getTime(),
    "fiyat-artan": (a, b) => a.card.price - b.card.price,
    "fiyat-azalan": (a, b) => b.card.price - a.card.price,
  };
  const sorter = compare[filters.sort];
  if (sorter) items.sort(sorter);
  // Tükenenler her sıralamada sonda
  items.sort((a, b) => Number(b.card.inStock) - Number(a.card.inStock));

  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  return {
    products: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => item.card),
    total: items.length,
    page,
    pageCount,
    flowerOptions,
  };
}

// ---------------------------------------------------------------------------
// Ürün sayfası
// ---------------------------------------------------------------------------

export const getProductBySlug = cache((slug: string) =>
  prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
      variants: { orderBy: { price: "asc" } },
      category: { include: { parent: { include: { parent: true } } } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { user: { select: { name: true } } },
      },
    },
  })
);

/** Ürüne, kategorisine ya da tüm mağazaya tanımlı ekstralar. */
export async function getAddonsForProduct(productId: string, categoryIds: string[]) {
  const addons = await prisma.addon.findMany({
    where: {
      isActive: true,
      OR: [
        { targetType: "ALL" },
        { targetType: "CATEGORY", categories: { some: { categoryId: { in: categoryIds } } } },
        { targetType: "PRODUCT", products: { some: { productId } } },
      ],
    },
    orderBy: { createdAt: "asc" },
  });
  return addons.map(({ id, name, description, price, image }) => ({ id, name, description, price: Number(price), image }));
}

export type AddonData = Awaited<ReturnType<typeof getAddonsForProduct>>[number];

export async function getApprovedReviews(take = 6) {
  const reviews = await prisma.review.findMany({
    where: { isApproved: true, rating: { gte: 4 }, comment: { not: null } },
    take,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } }, product: { select: { name: true, slug: true } } },
  });
  return reviews.map((review) => ({
    id: review.id,
    userName: maskName(review.user.name),
    rating: review.rating,
    comment: review.comment ?? "",
    productName: review.product.name,
    productSlug: review.product.slug,
    createdAt: review.createdAt,
  }));
}

/** "Ayşe Yılmaz" → "Ayşe Y." */
export function maskName(name: string | null): string {
  const [first, ...rest] = (name ?? "").trim().split(/\s+/);
  if (!first) return "Müşteri";
  const last = rest.at(-1);
  return last ? `${first} ${last.charAt(0)}.` : first;
}
