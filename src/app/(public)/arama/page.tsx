import type { Metadata } from "next";
import { ProductListing, type ListingSearchParams } from "@/components/catalog/product-listing";
import { EmptyState } from "@/components/shared/empty-state";
import { getSearchWhere } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Arama", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: ListingSearchParams }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 80) ?? "";
  return (
    <div className="container-shop pt-8">
      <h1 className="mb-6 font-heading text-3xl font-semibold lg:text-4xl">{query ? `“${query}” için sonuçlar` : "Arama"}</h1>
      {query ? (
        <ProductListing where={getSearchWhere(query)} searchParams={searchParams} basePath="/arama" emptyText="Yazımı kontrol edin ya da “gül”, “orkide” gibi daha kısa bir kelime deneyin." />
      ) : (
        <EmptyState title="Ne arıyorsunuz?" text="Üstteki arama kutusuna çiçek adı ya da özel gün yazın." href="/cicekler" action="Tüm çiçeklere bak" />
      )}
    </div>
  );
}
