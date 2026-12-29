"use client";

import { SectionHeading } from "@/components/home/section-heading";
import { useFavorites } from "@/components/shared/favorites-provider";
import { ProductGrid } from "@/components/shared/product-card";
import type { ProductCardData } from "@/lib/data/catalog";

export function FavoritesShelf({ products }: { products: ProductCardData[] }) {
  const { favorites } = useFavorites();
  const shown = products.filter((product) => favorites.includes(product.slug)).slice(0, 4);
  if (shown.length === 0) return null;
  return (
    <section className="container-shop">
      <SectionHeading title="Favorileriniz" href="/favoriler" />
      <ProductGrid products={shown} />
    </section>
  );
}
