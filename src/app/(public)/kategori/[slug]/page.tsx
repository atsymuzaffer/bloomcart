import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getProductsByCategorySlug } from "@/lib/data/catalog";
import { ProductGrid } from "@/components/shared/product-grid";
import { SortSelect } from "@/components/shared/sort-select";
import { Button } from "@/components/ui/button";
import { CaretRight } from "@phosphor-icons/react/ssr";
import type { ProductCardData } from "@/components/shared/product-card";
import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: `${category.name} | Florist Commerce`,
    description: `${category.name} koleksiyonumuzdaki en taze çiçek ve aranjmanları keşfedin, aynı gün kapınızda.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug } = await params;
  const { sort } = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const products = await getProductsByCategorySlug(
    slug,
    sort === "price-asc" || sort === "price-desc"
      ? { sort }
      : undefined
  );

  const cardData: ProductCardData[] = products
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

  // Hiyerarşik Breadcrumb listesi oluştur
  const breadcrumbTrail: { name: string; slug: string }[] = [];
  let currentParent: { name: string; slug: string; parent?: unknown } | null = category.parent;
  while (currentParent) {
    breadcrumbTrail.unshift({ name: currentParent.name, slug: currentParent.slug });
    currentParent = (currentParent.parent as { name: string; slug: string; parent?: unknown }) ?? null;
  }

  // Category modelinden gelen banner görseli (yeni alan)
  const heroBannerUrl: string | null =
    (category as unknown as { bannerImage?: string | null }).bannerImage ?? null;

  // Child kategorilerin görsel tile'ı için image alanını da çekiyoruz
  const children = (category.children ?? []) as unknown as Array<{
    id: string;
    name: string;
    slug: string;
    image?: string | null;
    bannerImage?: string | null;
  }>;

  const baseUrl = siteUrl;

  return (
    <div>
      <BreadcrumbJsonLd
        items={[
          { name: "Ana Sayfa", url: baseUrl },
          ...breadcrumbTrail.map((b) => ({
            name: b.name,
            url: `${baseUrl}/kategori/${b.slug}`,
          })),
          { name: category.name, url: `${baseUrl}/kategori/${category.slug}` },
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* ── Breadcrumb ── */}
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground transition-colors font-medium">
                Ana Sayfa
              </Link>
            </li>
            {breadcrumbTrail.map((crumb) => (
              <li key={crumb.slug} className="flex items-center gap-1.5">
                <CaretRight className="h-3 w-3 text-slate-400" />
                <Link
                  href={`/kategori/${crumb.slug}`}
                  className="hover:text-foreground transition-colors font-medium"
                >
                  {crumb.name}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <CaretRight className="h-3 w-3 text-slate-400" />
              <span className="text-slate-900 font-bold">{category.name}</span>
            </li>
          </ol>
        </nav>

        {/* ── Başlık ── */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
              {category.name}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Aynı gün teslimat seçeneğiyle toplam <strong>{cardData.length}</strong> taze ürün listeleniyor.
            </p>
          </div>
          <SortSelect />
        </div>

        {/* ── Alt Kategori Görselli Tile'lar ── */}
        {children.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Alt Koleksiyonlar ({children.length})
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {children.map((child) => {
                const imgSrc = child.bannerImage || child.image;
                return (
                  <Link
                    key={child.slug}
                    href={`/kategori/${child.slug}`}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white hover:border-emerald-300 shadow-2xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col"
                  >
                    {imgSrc ? (
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-50">
                        <Image
                          src={imgSrc}
                          alt={child.name}
                          fill
                          sizes="(min-width: 1200px) 16vw, (min-width: 768px) 25vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-108"
                          unoptimized
                        />
                        <div className="absolute inset-x-2.5 bottom-2.5 bg-white/95 backdrop-blur-md rounded-xl p-2.5 border border-white/60 shadow-sm flex items-center justify-between transition-all duration-300 group-hover:bg-emerald-800 group-hover:text-white group-hover:shadow-md">
                          <span className="text-xs font-bold text-slate-800 group-hover:text-white truncate transition-colors">
                            {child.name}
                          </span>
                          <CaretRight className="h-3.5 w-3.5 text-emerald-700 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-4 bg-slate-50 hover:bg-emerald-50/50 transition-colors">
                        <span className="text-xs font-bold text-slate-800">{child.name}</span>
                        <CaretRight className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Ürün Izgarası ── */}
        {cardData.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-20 text-center text-muted-foreground">
            <p className="text-sm font-medium text-slate-700">Bu koleksiyonda henüz ürün bulunmuyor.</p>
            <p className="text-xs text-muted-foreground mt-1">Dilerseniz diğer taze çiçek koleksiyonlarımıza göz atabilirsiniz.</p>
            <Button asChild variant="outline" className="mt-4 rounded-xl text-xs font-bold">
              <Link href="/kategori/tum-cicekler">Tüm Çiçekleri İncele</Link>
            </Button>
          </div>
        ) : (
          <ProductGrid products={cardData} />
        )}
      </div>
    </div>
  );
}
