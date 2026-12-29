"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ShoppingBag } from "@phosphor-icons/react/ssr";
import { CartLine } from "@/components/cart/cart-line";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { useStoreConfig } from "@/components/shared/store-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatCurrency } from "@/lib/format";
import { useCartStore, useCartTotal } from "@/store/cart-store";

/** Üyelik gerekiyorsa ödeme düğmesi önce giriş sayfasına götürür. */
export function useCheckoutHref() {
  const { status } = useSession();
  const { guestCheckoutEnabled } = useStoreConfig();
  return status === "authenticated" || guestCheckoutEnabled ? "/checkout" : "/giris?callbackUrl=/checkout";
}

export function CartSheet() {
  const isOpen = useCartStore((s) => s.isOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const total = useCartTotal();
  const { freeShippingThreshold } = useStoreConfig();
  const checkoutHref = useCheckoutHref();

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="right" className="w-full gap-0 p-0 text-base sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="font-heading text-xl font-semibold">Sepetim</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <EmptyCart onNavigate={closeCart} />
        ) : (
          <>
            <div className="border-b border-border bg-emerald-50 px-6 py-3 empty:hidden">
              <FreeShippingBar subtotal={total} threshold={freeShippingThreshold} />
            </div>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {items.map((item) => <CartLine key={item.variantId} item={item} onNavigate={closeCart} />)}
            </ul>
            <div className="space-y-3 border-t border-border p-6">
              <p className="flex items-baseline justify-between">
                <span>Ara toplam</span>
                <span className="text-xl font-semibold tabular-nums">{formatCurrency(total)}</span>
              </p>
              <p className="text-sm text-muted-foreground">Teslimat ücreti ve kupon bir sonraki adımda hesaplanır.</p>
              <Button asChild size="lg" className="w-full"><Link href={checkoutHref} onClick={closeCart}>Siparişi tamamla</Link></Button>
              <Button asChild size="lg" variant="outline" className="w-full"><Link href="/sepet" onClick={closeCart}>Sepete git</Link></Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <ShoppingBag className="size-12 text-slate-300" />
      <div>
        <p className="font-heading text-xl font-semibold">Sepetiniz boş</p>
        <p className="mt-1 text-muted-foreground">Bir buket seçtiğinizde burada görünecek.</p>
      </div>
      <Button asChild size="lg"><Link href="/cicekler" onClick={onNavigate}>Çiçeklere bak</Link></Button>
    </div>
  );
}
