"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, CaretRight, ShoppingCart, Flower } from "@phosphor-icons/react/ssr";
import { useFavorites } from "@/components/shared/favorites-provider";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { useCartStore } from "@/store/cart-store";
import { formatCurrency } from "@/lib/format";
import type { ProductCardData } from "@/components/shared/product-card";

/**
 * Favoriler Rafı - Biraz daha küçültülmüş, fotoğrafı korunan mini vitrin kartları.
 */
export function FavoritesShelf({ allProducts = [] }: { allProducts: ProductCardData[]; small?: boolean }) {
  const { favorites, mounted } = useFavorites();
  const addItem = useCartStore((s) => s.addItem);

  // Mount olmadan render etme (hydration mismatch engellemek için)
  if (!mounted) return null;

  // Favoriler boşsa render etme
  if (favorites.length === 0) return null;

  const favoriteProducts = allProducts.filter((p) => favorites.includes(p.slug));
  if (favoriteProducts.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-slate-50/60 border border-slate-200/70 p-2.5 sm:p-3">
        {/* Üst Başlık */}
        <div className="mb-2 flex items-center justify-between border-b border-slate-200/50 pb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="flex h-4.5 w-4.5 items-center justify-center rounded-md bg-rose-100 text-rose-600">
              <Heart className="h-2.5 w-2.5" weight="fill" />
            </div>
            <h2 className="font-heading text-xs font-bold text-slate-800">
              Favorileriniz
            </h2>
            <span className="text-[9px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.2 rounded-full">
              {favoriteProducts.length}
            </span>
          </div>

          <Link
            href="/favoriler"
            className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
          >
            <span>Tümünü Gör</span>
            <CaretRight className="h-2.5 w-2.5" />
          </Link>
        </div>

        {/* Daha da Küçültülmüş Mini Kartlar */}
        <div 
          className="flex items-stretch gap-2 overflow-x-auto pb-0.5 scrollbar-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {favoriteProducts.map((product) => (
            <div
              key={product.slug}
              className="w-[90px] sm:w-[98px] shrink-0 rounded-lg bg-white border border-slate-200/90 p-1 shadow-2xs hover:border-emerald-300 transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Mini Fotoğraf */}
                <div className="relative aspect-square w-full rounded-md overflow-hidden bg-slate-100">
                  <Link href={`/urun/${product.slug}`} className="block h-full w-full">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="98px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-300">
                        <Flower className="h-4 w-4" />
                      </div>
                    )}
                  </Link>

                  {/* Kalp İkonu */}
                  <div className="absolute right-0.5 top-0.5 z-10 scale-65 origin-top-right">
                    <FavoriteButton slug={product.slug} />
                  </div>
                </div>

                {/* Ürün İsmi */}
                <Link
                  href={`/urun/${product.slug}`}
                  className="mt-1 block text-[10px] font-bold text-slate-800 hover:text-emerald-700 line-clamp-1 transition-colors leading-tight"
                  title={product.name}
                >
                  {product.name}
                </Link>
              </div>

              {/* Fiyat ve Sepete Ekle Butonu */}
              <div className="mt-1 pt-1 border-t border-slate-100">
                <span className="block text-[10px] sm:text-[11px] font-black text-slate-900 leading-none">
                  {formatCurrency(product.price)}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      variantId: product.variantId,
                      productSlug: product.slug,
                      productName: product.name,
                      variantLabel: product.variantLabel,
                      price: product.price,
                      image: product.image,
                    })
                  }
                  className="mt-1 flex h-5 w-full items-center justify-center gap-0.5 rounded-md bg-slate-900 hover:bg-emerald-700 text-white text-[9px] font-bold transition-colors cursor-pointer"
                >
                  <ShoppingCart className="h-2.5 w-2.5" />
                  <span>Ekle</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
