import type { Metadata } from "next";
import { ProductListing, type ListingSearchParams } from "@/components/catalog/product-listing";
import { Breadcrumb } from "@/components/shared/breadcrumb";

export const metadata: Metadata = {
  title: "İndirimdekiler",
  description: "Fiyatı düşen buket, çiçek ve bitkiler.",
  alternates: { canonical: "/indirimdekiler" },
};

export default function SalePage({ searchParams }: { searchParams: ListingSearchParams }) {
  return (
    <div className="container-shop">
      <Breadcrumb items={[{ name: "İndirimdekiler", href: "/indirimdekiler" }]} />
      <h1 className="mb-6 font-heading text-4xl font-semibold lg:text-5xl">İndirimdekiler</h1>
      <ProductListing
        where={{ compareAtPrice: { not: null } }}
        onSaleOnly
        searchParams={searchParams}
        basePath="/indirimdekiler"
        emptyText="Şu anda indirimli ürün yok."
      />
    </div>
  );
}
