"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { useFavorites } from "@/components/shared/favorites-provider";
import { ProductGrid } from "@/components/shared/product-card";
import { useMounted } from "@/hooks/use-mounted";
import { getFavoriteCards } from "@/lib/actions/favorites";
import type { ProductCardData } from "@/lib/data/catalog";

export function FavoritesClient() {
  const mounted = useMounted();
  const { favorites } = useFavorites();
  const [products, setProducts] = useState<ProductCardData[] | null>(null);
  const key = favorites.join(",");

  useEffect(() => {
    let active = true;
    getFavoriteCards(key ? key.split(",") : []).then((cards) => active && setProducts(cards));
    return () => {
      active = false;
    };
  }, [key]);

  if (!mounted || !products) return <div className="min-h-96" aria-busy="true" />;
  const shown = products.filter((product) => favorites.includes(product.slug));
  if (shown.length === 0) {
    return <EmptyState title="Henüz favoriniz yok" text="Beğendiğiniz çiçeklerin üzerindeki kalbe dokunun, burada toplansın." href="/cicekler" action="Çiçeklere bak" />;
  }
  return <ProductGrid products={shown} />;
}
