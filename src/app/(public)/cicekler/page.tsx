import type { Metadata } from "next";
import { ProductListing, type ListingSearchParams } from "@/components/catalog/product-listing";
import { Breadcrumb } from "@/components/shared/breadcrumb";

export const metadata: Metadata = {
  title: "Tüm çiçekler",
  description: "Buketler, güller, orkideler ve saksı çiçekleri.",
  alternates: { canonical: "/cicekler" },
};

export default function AllProductsPage({ searchParams }: { searchParams: ListingSearchParams }) {
  return (
    <div className="container-shop">
      <Breadcrumb items={[{ name: "Tüm çiçekler", href: "/cicekler" }]} />
      <h1 className="mb-6 font-heading text-4xl font-semibold lg:text-5xl">Tüm çiçekler</h1>
      <ProductListing where={{}} searchParams={searchParams} basePath="/cicekler" emptyText="Ürünler eklendiğinde bu sayfada listelenir." />
    </div>
  );
}
