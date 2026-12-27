"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ShoppingCart } from "@phosphor-icons/react/ssr";
import { formatCurrency } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import { useFavorites } from "@/components/shared/favorites-provider";

interface WishlistProduct {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  variantId: string;
  variantLabel: string;
}

export function WishlistGrid({ products }: { products: WishlistProduct[] }) {
  const [items, setItems] = useState(products);
  const addItem = useCartStore((s) => s.addItem);
  const { toggleFavorite } = useFavorites();

  const handleRemove = async (slug: string) => {
    setItems((prev) => prev.filter((p) => p.slug !== slug));
    await toggleFavorite(slug);
  };

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((product) => (
        <div
          key={product.productId}
          className="group relative flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border/60"
        >
          <button
            type="button"
            onClick={() => handleRemove(product.slug)}
            aria-label={`${product.name} favorilerden kaldır`}
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm hover:text-destructive cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
          <Link href={`/urun/${product.slug}`} className="relative block aspect-4/5 overflow-hidden bg-secondary">
            {product.image && (
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </Link>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <Link href={`/urun/${product.slug}`} className="font-heading font-medium hover:underline">
              {product.name}
            </Link>
            <span className="text-lg font-semibold tabular-nums">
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
              className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden />
              Sepete Ekle
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
