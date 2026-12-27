"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash, ShoppingCart, Truck, ArrowRight, Sparkle } from "@phosphor-icons/react/ssr";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/format";
import { useSession } from "next-auth/react";
import { useCartStore, useCartTotal } from "@/store/cart-store";

const FREE_SHIPPING_THRESHOLD = 1500;

export function CartSheet() {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && !!session?.user;
  const isOpen = useCartStore((s) => s.isOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const total = useCartTotal();

  const diff = FREE_SHIPPING_THRESHOLD - total;
  const progressPercent = Math.min(100, Math.round((total / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (open ? undefined : closeCart())}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md p-0">
        <SheetHeader className="p-6 pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-heading text-xl font-bold text-slate-900">
              Alışveriş Sepetim
            </SheetTitle>
            <span className="text-xs font-semibold text-muted-foreground">
              {items.length} Ürün
            </span>
          </div>

          {/* Ücretsiz Teslimat İlerleme Çubuğu */}
          <div className="mt-3 rounded-2xl bg-emerald-50 border border-emerald-200/80 p-3 text-xs">
            <div className="flex items-center gap-2 mb-1.5 font-bold text-emerald-950">
              <Truck className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>
                {diff <= 0 ? (
                  "Tebrikler! Ücretsiz Aynı Gün Teslimat Kazandınız."
                ) : (
                  <>
                    Ücretsiz teslimata son{" "}
                    <strong className="text-primary">{formatCurrency(diff)}</strong> kaldı!
                  </>
                )}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-emerald-200/60 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center text-muted-foreground">
            <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <ShoppingCart className="h-8 w-8" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-base">Sepetiniz Boş</p>
              <p className="text-xs text-muted-foreground mt-1">
                Sevdiklerinize en taze çiçekleri göndermek için koleksiyonlarımızı keşfedin.
              </p>
            </div>
            <Button
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
              onClick={closeCart}
              asChild
            >
              <Link href="/kategori/tum-cicekler">Alışverişe Başla</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Ürün Listesi */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="flex flex-col gap-4">
                {items.map((item) => (
                  <li
                    key={item.variantId}
                    className="flex gap-3.5 p-3 rounded-2xl border border-slate-100 bg-slate-50/50 shadow-2xs"
                  >
                    <div className="relative h-20 w-18 shrink-0 overflow-hidden rounded-xl bg-slate-100 border">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-400">
                          <ShoppingCart className="h-6 w-6" />
                        </div>
                      )}
                    </div>


                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900 leading-tight">
                            {item.productName}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {item.variantLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`${item.productName} ürününü sepetten kaldır`}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50">
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-0.5">
                          <button
                            type="button"
                            className="text-xs font-bold text-slate-700 hover:text-primary"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            aria-label="Azalt"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-4 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="text-xs font-bold text-slate-700 hover:text-primary"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            aria-label="Artır"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Alt Çubuk */}
            <div className="p-6 border-t border-slate-100 bg-white space-y-4">
              <div className="flex items-center justify-between text-base font-bold text-slate-900">
                <span>Ara Toplam</span>
                <span className="text-xl font-black text-primary tabular-nums">
                  {formatCurrency(total)}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Teslimat saati ve hediye kartı bilgileri ödeme adımında girilecektir.
              </p>
              <div className="flex flex-col gap-2">
                <Button
                  asChild
                  size="lg"
                  className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold gap-2 shadow-md cursor-pointer"
                  onClick={closeCart}
                >
                  <Link href={isAuthenticated ? "/checkout" : "/giris?callbackUrl=/checkout"}>
                    <span>Siparişi Tamamla</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full rounded-xl text-xs"
                  onClick={closeCart}
                >
                  <Link href="/sepet">Sepet Sayfasına Git</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

