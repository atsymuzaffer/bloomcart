"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { ShoppingCart, Eye, Plant, Clock } from "@phosphor-icons/react/ssr";
import { formatCurrency } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { FavoriteButton } from "@/components/shared/favorite-button";

export interface ProductCardData {
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number | null;
  image: string | null;
  badge?: string;
  variantId: string;
  variantLabel: string;
}

export function ProductCard({ product, small = false }: { product: ProductCardData; small?: boolean }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && !!session?.user;

  const addItem = useCartStore((state) => state.addItem);
  const openQuickView = useUIStore((state) => state.openQuickView);

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/giris?callbackUrl=/urun/${product.slug}`);
      return;
    }

    addItem({
      variantId: product.variantId,
      productSlug: product.slug,
      productName: product.name,
      variantLabel: product.variantLabel,
      price: product.price,
      image: product.image,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="group relative flex flex-col h-full overflow-hidden rounded-md bg-white border border-border/80 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/30 w-full"
    >
      {/* Görsel Alanı */}
      <div className="relative aspect-4/5 w-full overflow-hidden bg-slate-50">
        <Link href={`/urun/${product.slug}`} className="relative block h-full w-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Plant className="h-8 w-8" />
            </div>
          )}
        </Link>

        {/* Rozetler (Sol Üst) */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {product.badge && (
            <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white shadow-xs">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              %{discountPercent} İndirim
            </span>
          )}
        </div>

        {/* Hydration-safe Favori Butonu */}
        <FavoriteButton slug={product.slug} />

        {/* Hızlı Bakış Butonu (Hover ile Çıkar) */}
        <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openQuickView(product);
            }}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-xs py-2 text-xs font-semibold text-slate-800 shadow-md transition-all hover:bg-white hover:text-primary cursor-pointer"
          >
            <Eye className="h-4 w-4" />
            <span>Hızlı İncele</span>
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={`${product.name} sepete ekle`}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-md transition-all hover:bg-primary/90 hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Kart Metin & Fiyat Bilgisi */}
      <div className="flex flex-1 flex-col justify-between p-4 bg-white">
        <div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 mb-1">
            <Clock className="h-3 w-3" />
            <span>Aynı Gün Teslimat</span>
          </div>
          <Link
            href={`/urun/${product.slug}`}
            className="font-heading text-sm font-semibold leading-snug text-slate-900 line-clamp-2 transition-colors hover:text-primary"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-3 flex items-baseline gap-2 pt-2 border-t border-slate-100">
          <span className="text-base font-bold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
