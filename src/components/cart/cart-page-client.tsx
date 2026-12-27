"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash, ShoppingCart } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useSession } from "next-auth/react";
import { useCartStore, useCartTotal } from "@/store/cart-store";

export function CartPageClient() {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && !!session?.user;
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const total = useCartTotal();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-border py-24 text-center">
        <ShoppingCart className="h-12 w-12 text-muted-foreground" aria-hidden />
        <p className="text-lg font-medium">Sepetiniz boş</p>
        <p className="max-w-sm text-muted-foreground">
          Sevdiklerinize göndermek için taze çiçek koleksiyonumuza göz atın.
        </p>
        <Button asChild size="lg">
          <Link href="/">Alışverişe Başla</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.variantId}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex gap-4 overflow-hidden rounded-2xl border border-border/60 bg-card p-4"
            >
              <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/urun/${item.productSlug}`}
                      className="font-heading text-base font-medium hover:underline"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-sm text-muted-foreground">{item.variantLabel}</p>
                    {item.customMessage && (
                      <p className="mt-1 text-xs italic text-muted-foreground">
                        Kart notu: “{item.customMessage}”
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    aria-label={`${item.productName} ürününü sepetten kaldır`}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 rounded-full border border-border px-1.5 py-0.5">
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-muted"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      aria-label="Azalt"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    <span className="w-5 text-center text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-muted"
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      aria-label="Artır"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                  <span className="font-medium tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="h-fit rounded-2xl border border-border/60 bg-card p-6">
        <h2 className="font-heading text-lg font-semibold">Sipariş Özeti</h2>
        <div className="mt-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Ara Toplam</span>
            <span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Teslimat</span>
            <span className="text-muted-foreground">Ödemede hesaplanır</span>
          </div>
        </div>
        <div className="my-4 h-px bg-border" />
        <div className="flex justify-between text-base font-semibold">
          <span>Toplam</span>
          <span className="tabular-nums">{formatCurrency(total)}</span>
        </div>
        <Button asChild size="lg" className="mt-6 w-full cursor-pointer">
          <Link href={isAuthenticated ? "/checkout" : "/giris?callbackUrl=/checkout"}>
            Ödemeye Geç
          </Link>
        </Button>
      </div>
    </div>
  );
}
