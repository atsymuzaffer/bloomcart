"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "@phosphor-icons/react/ssr";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { Price } from "@/components/shared/price";
import { Rating } from "@/components/shared/rating";
import type { ProductCardData } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";
import { toCartItem, useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const addItem = useCartStore((s) => s.addItem);
  const openQuickView = useUIStore((s) => s.openQuickView);
  const discount = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  const hasOptions = product.variants.length > 1;

  return (
    <article className="group relative">
      <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-mist">
        {product.image && (
          <Image
            src={product.image}
            alt=""
            fill
            preload={priority}
            sizes="(min-width: 1280px) 290px, (min-width: 768px) 33vw, 50vw"
            className={cn("object-cover transition-transform duration-300 group-hover:scale-[1.03]", !product.inStock && "opacity-60")}
          />
        )}
        {!product.inStock ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-sm font-medium">Tükendi</span>
        ) : (
          discount >= 5 && <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-sm font-semibold text-white">%{discount}</span>
        )}
        {product.inStock && (
          <button
            type="button"
            aria-label={hasOptions ? `${product.name}: boy seç ve sepete ekle` : `${product.name}: sepete ekle`}
            onClick={() => (hasOptions ? openQuickView(product) : addItem(toCartItem(product, product.variants[0])))}
            className="absolute bottom-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-primary text-white hover:bg-emerald-800"
          >
            <Plus className="size-5" weight="bold" />
          </button>
        )}
      </div>
      <FavoriteButton slug={product.slug} name={product.name} className="absolute right-3 top-3 z-10" />
      <div className="pt-3">
        <h3 className="font-sans text-base font-medium leading-snug tracking-normal">
          <Link href={`/urun/${product.slug}`} className="after:absolute after:inset-0">{product.name}</Link>
        </h3>
        {product.reviewCount > 0 && <Rating value={product.rating} count={product.reviewCount} className="mt-1" />}
        <Price price={product.price} compareAtPrice={product.compareAtPrice} className="mt-1 text-lg" />
      </div>
    </article>
  );
}

export function ProductGrid({ products, priority = false }: { products: ProductCardData[]; priority?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={priority && index < 4} />
        </li>
      ))}
    </ul>
  );
}
