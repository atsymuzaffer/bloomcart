import type { MetadataRoute } from "next";
import { OCCASION_ROOT } from "@/lib/data/catalog";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/site";

// İçerik veritabanından gelir; derleme anında sabitlenirse yeni ürünler görünmez
export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "", "/cicekler", "/indirimdekiler", "/blog", "/hakkimizda", "/iletisim", "/sss", "/kurumsal", "/siparis-takip",
  "/iptal-iade", "/mesafeli-satis-sozlesmesi", "/gizlilik-politikasi", "/kullanim-sartlari", "/cerez-politikasi",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const select = { slug: true, updatedAt: true } as const;
  const [products, categories, posts, pages] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true, variants: { some: {} } }, select }),
    prisma.category.findMany({ where: { slug: { not: OCCASION_ROOT } }, select }),
    prisma.blogPost.findMany({ where: { isPublished: true }, select }),
    prisma.page.findMany({ where: { isPublished: true }, select }),
  ]);
  const entries = (prefix: string, rows: { slug: string; updatedAt: Date }[]) =>
    rows.map((row) => ({ url: `${siteUrl}/${prefix}/${row.slug}`, lastModified: row.updatedAt }));
  return [
    ...STATIC_PATHS.map((path) => ({ url: siteUrl + path })),
    ...entries("kategori", categories),
    ...entries("urun", products),
    ...entries("blog", posts),
    ...entries("sayfa", pages),
  ];
}
