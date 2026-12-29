import Link from "next/link";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductGrid } from "@/components/shared/product-card";
import { Button } from "@/components/ui/button";
import type { Prisma } from "@/generated/prisma/client";
import { SORT_OPTIONS, listProducts, parseProductFilters } from "@/lib/data/catalog";

export type ListingSearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Kategori, arama ve indirim sayfalarının ortak ürün listesi. */
export async function ProductListing({
  where, searchParams, basePath, emptyText, onSaleOnly = false,
}: {
  where: Prisma.ProductWhereInput;
  searchParams: ListingSearchParams;
  basePath: string;
  emptyText: string;
  onSaleOnly?: boolean;
}) {
  const params = await searchParams;
  const filters = parseProductFilters(params);
  const { products, total, page, pageCount, flowerOptions } = await listProducts(where, filters, onSaleOnly);
  const query = typeof params.q === "string" ? params.q : undefined;
  const activeCount =
    filters.flowers.length + Number(filters.inStock) + Number(filters.min !== undefined || filters.max !== undefined);

  const pageHref = (target: number) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) for (const v of [value ?? []].flat()) next.append(key, v);
    if (target > 1) next.set("sayfa", String(target));
    else next.delete("sayfa");
    return next.size > 0 ? `${basePath}?${next}` : basePath;
  };
  const clearHref = query ? `${basePath}?q=${encodeURIComponent(query)}` : basePath;

  return (
    <>
      <FilterPanel
        basePath={basePath}
        query={query}
        total={total}
        sort={filters.sort}
        sortOptions={SORT_OPTIONS}
        flowers={filters.flowers}
        flowerOptions={flowerOptions}
        min={filters.min}
        max={filters.max}
        inStock={filters.inStock}
        activeCount={activeCount}
        clearHref={clearHref}
      />
      {products.length > 0 ? (
        <ProductGrid products={products} priority={page === 1} />
      ) : activeCount > 0 ? (
        <EmptyState title="Bu filtrelere uyan ürün yok" text="Fiyat aralığını genişletin ya da filtreleri kaldırın." href={clearHref} action="Filtreleri kaldır" />
      ) : (
        <EmptyState title="Burada henüz ürün yok" text={emptyText} href="/cicekler" action="Tüm çiçeklere bak" />
      )}
      {pageCount > 1 && (
        <nav aria-label="Sayfalar" className="mt-12 flex items-center justify-center gap-4">
          {page > 1 ? <Button asChild variant="outline"><Link href={pageHref(page - 1)} rel="prev">Önceki</Link></Button> : <Button variant="outline" disabled>Önceki</Button>}
          <span className="tabular-nums">{page} / {pageCount}</span>
          {page < pageCount ? <Button asChild variant="outline"><Link href={pageHref(page + 1)} rel="next">Sonraki</Link></Button> : <Button variant="outline" disabled>Sonraki</Button>}
        </nav>
      )}
    </>
  );
}
