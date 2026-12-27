"use client";

import { useEffect, useState } from "react";
import { useFavorites } from "@/components/shared/favorites-provider";
import { WishlistGrid } from "@/components/product/wishlist-grid";
import type { ProductCardData } from "@/components/shared/product-card";
import { Loader2 } from "lucide-react";

export function FavoritesClient({
  fetchProductsBySlugsAction,
}: {
  fetchProductsBySlugsAction: (slugs: string[]) => Promise<any[]>;
}) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const { favorites } = useFavorites();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    async function loadFavorites() {
      setLoading(true);
      try {
        if (favorites.length === 0) {
          setProducts([]);
          return;
        }

        const data = await fetchProductsBySlugsAction(favorites);
        
        const formatted = data
          .filter((p) => p.variants && p.variants.length > 0)
          .map((p) => ({
            productId: p.id,
            slug: p.slug,
            name: p.name,
            price: Number(p.variants[0].price),
            image: p.images?.[0]?.url ?? null,
            variantId: p.variants[0].id,
            variantLabel: p.variants[0].label ?? p.variants[0].size,
          }));
          
        setProducts(formatted);
      } catch (err) {
        console.error("Error loading favorites:", err);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, [favorites, mounted, fetchProductsBySlugsAction]);

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center py-20 text-emerald-700">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
        Henüz favori ürününüz yok. Beğendiğiniz ürünlerin sayfasındaki kalp
        simgesine dokunarak buraya ekleyebilirsiniz.
      </div>
    );
  }

  return <WishlistGrid products={products} />;
}
