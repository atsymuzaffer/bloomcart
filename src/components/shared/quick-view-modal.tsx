"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShoppingCart, Heart, ArrowRight, Truck, Sparkle } from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";
import { useFavorites } from "@/components/shared/favorites-provider";

export function QuickViewModal() {
  const product = useUIStore((s) => s.quickViewProduct);
  const close = useUIStore((s) => s.closeQuickView);
  const addItem = useCartStore((s) => s.addItem);
  const { toggleFavorite, isFavorite: checkFavorite, mounted } = useFavorites();
  const isFavorite = Boolean(product && mounted && checkFavorite(product.slug));

  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && !!session?.user;

  if (!product) return null;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      close();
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
    close();
  };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden rounded-3xl">
        <div className="grid sm:grid-cols-2 gap-0">
          {/* Ürün Görseli */}
          <div className="relative aspect-square sm:aspect-auto w-full min-h-[300px] bg-secondary">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground text-sm">
                Görsel yok
              </div>
            )}
            {product.badge && (
              <span className="absolute top-4 left-4 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white shadow-sm">
                {product.badge}
              </span>
            )}
          </div>

          {/* Ürün Detayları */}
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <DialogTitle className="font-heading text-xl sm:text-2xl font-bold leading-snug">
                  {product.name}
                </DialogTitle>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product.slug)}
                  className={`p-2 rounded-full border transition-all ${
                    isFavorite
                      ? "border-rose-300 bg-rose-50 text-rose-600"
                      : "border-border text-muted-foreground hover:text-rose-600 hover:bg-rose-50"
                  }`}
                  aria-label="Favorilere ekle"
                >
                  <Heart className="h-5 w-5" weight={isFavorite ? "fill" : "regular"} />
                </button>
              </div>

              {/* Fiyat Bilgisi */}
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-extrabold text-foreground">
                  {formatCurrency(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-base text-muted-foreground line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>

              {/* Teslimat Rozeti */}
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 text-emerald-800 px-3 py-2 text-xs font-medium border border-emerald-100">
                <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Bugün Ücretsiz Aynı Gün Teslimat</span>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Taze kesim çiçeklerle usta floristlerimiz tarafından el yapımı olarak özenle hazırlanmıştır. Özel korumalı vazo ambalajında ve hediye kartınızla teslim edilir.
              </p>
            </div>

            {/* Alt Butonlar */}
            <div className="mt-6 space-y-3">
              <Button
                size="lg"
                onClick={handleAddToCart}
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl shadow-md gap-2"
              >
                <ShoppingCart className="h-4 w-4" />
                Sepete Ekle
              </Button>
              <Button
                variant="outline"
                size="sm"
                asChild
                onClick={close}
                className="w-full rounded-xl text-xs"
              >
                <Link href={`/urun/${product.slug}`}>
                  Tüm Detayları Gör
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
