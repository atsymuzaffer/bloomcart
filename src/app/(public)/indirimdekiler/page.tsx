import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/shared/product-grid";
import { SortSelect } from "@/components/shared/sort-select";
import { CaretRight, Sparkle, Tag, Fire } from "@phosphor-icons/react/ssr";
import type { ProductCardData } from "@/components/shared/product-card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İndirimdeki Çiçekler & Günün Fırsatları | Florist Commerce",
  description: "Seçili taze çiçek, buket ve özel hediyelerde kaçırılmayacak indirimli fiyatlar ve aynı gün teslimat.",
};

export const dynamic = "force-dynamic";

export default async function DiscountedProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const { sort } = await searchParams;

  const orderBy =
    sort === "price-asc"
      ? { basePrice: "asc" as const }
      : sort === "price-desc"
        ? { basePrice: "desc" as const }
        : { createdAt: "desc" as const };

  // compareAtPrice alanı null olmayan ve compareAtPrice > 0 olan ürünleri getir
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      compareAtPrice: { not: null, gt: 0 },
    },
    orderBy,
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
  });

  const cardData: ProductCardData[] = products
    .filter((p) => p.variants.length > 0 && p.compareAtPrice && Number(p.compareAtPrice) > Number(p.variants[0].price))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      price: Number(p.variants[0].price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      image: p.images[0]?.url ?? null,
      badge: "Günün Fırsatı",
      variantId: p.variants[0].id,
      variantLabel: p.variants[0].label ?? p.variants[0].size,
    }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ── Breadcrumb ── */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-foreground transition-colors font-medium">
              Ana Sayfa
            </Link>
          </li>
          <li className="flex items-center gap-1.5">
            <CaretRight className="h-3 w-3 text-slate-400" />
            <span className="text-slate-900 font-bold">İndirimdekiler</span>
          </li>
        </ol>
      </nav>

      {/* ── Hero Başlık & Banner ── */}
      <div className="mb-8 rounded-3xl bg-gradient-to-r from-rose-950 via-rose-900 to-emerald-950 p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-400/30 px-3 py-1 text-xs font-bold text-rose-200 mb-3 backdrop-blur-xs">
            <Fire className="h-4 w-4 text-rose-400" weight="fill" />
            <span>Kaçırılmayacak Fırsatlar</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            İndirimdeki Çiçekler & Koleksiyonlar
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-rose-100/90 leading-relaxed">
            Usta floristlerimizin taze aranjmanlarında <strong>%30&apos;a varan indirimler</strong> ve aynı gün kapınıza teslim güvencesi.
          </p>
        </div>

        <div className="absolute right-[-20px] bottom-[-20px] opacity-10 pointer-events-none">
          <Tag className="h-64 w-64 text-white" weight="fill" />
        </div>
      </div>

      {/* ── Başlık Barı & Sıralama ── */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
            Toplam {cardData.length} İndirimli Ürün
          </span>
        </div>
        <SortSelect />
      </div>

      {/* ── Ürün Listesi ── */}
      {cardData.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 py-20 text-center text-muted-foreground">
          <Sparkle className="mx-auto h-10 w-10 text-slate-300 mb-2" />
          <p className="text-sm font-bold text-slate-700">Şu anda aktif indirimli ürün bulunmuyor.</p>
          <p className="text-xs text-slate-400 mt-1">Tüm koleksiyonları incelemek için ana sayfaya dönebilirsiniz.</p>
        </div>
      ) : (
        <ProductGrid products={cardData} />
      )}
    </div>
  );
}
