"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CartLine } from "@/components/cart/cart-line";
import { EmptyCart, useCheckoutHref } from "@/components/cart/cart-sheet";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { getCartQuote, type CartQuote } from "@/lib/actions/checkout";
import { formatCurrency } from "@/lib/format";
import { useCartStore, useCartTotal } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

export function CartPageClient() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const localTotal = useCartTotal();
  const city = useUIStore((s) => s.city);
  const district = useUIStore((s) => s.district);
  const openDistrictModal = useUIStore((s) => s.openDistrictModal);
  const checkoutHref = useCheckoutHref();
  const [quote, setQuote] = useState<CartQuote | null>(null);

  // Fiyat ve stok sepete eklendiğinden beri değişmiş olabilir; tutarlar sunucudan gelir
  useEffect(() => {
    if (items.length === 0) return;
    let active = true;
    const timer = setTimeout(async () => {
      const result = await getCartQuote({
        items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        city: city || undefined,
        district: district || undefined,
      }).catch(() => null);
      if (active) setQuote(result);
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [items, city, district]);

  if (!mounted) return <div className="min-h-96" />;
  if (items.length === 0) return <EmptyCart />;

  const lines = new Map(quote?.lines.map((line) => [line.id, line]));
  const warningFor = (id: string, quantity: number) => {
    if (quote?.unavailableIds.includes(id)) return "Bu ürün artık satışta değil. Devam etmek için sepetten çıkarın.";
    const stock = lines.get(id)?.stock;
    if (stock === 0) return "Bu ürün tükendi. Devam etmek için sepetten çıkarın.";
    if (typeof stock === "number" && stock < quantity) return `Stokta ${stock} adet kaldı.`;
    return null;
  };
  const blocked = items.some((item) => warningFor(item.variantId, item.quantity));
  const subtotal = quote?.subtotal ?? localTotal;
  const belowMinimum = quote && quote.minOrderAmount > 0 && subtotal < quote.minOrderAmount;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
      <ul className="divide-y divide-border border-y border-border">
        {items.map((item) => (
          <CartLine key={item.variantId} item={item} unitPrice={lines.get(item.variantId)?.unitPrice} warning={warningFor(item.variantId, item.quantity)} />
        ))}
      </ul>
      <section aria-label="Sepet özeti" className="space-y-4 rounded-2xl bg-secondary p-6 lg:sticky lg:top-40">
        <FreeShippingBar subtotal={subtotal} threshold={quote?.freeShippingThreshold ?? 0} />
        <dl className="space-y-2">
          <div className="flex justify-between"><dt>Ara toplam</dt><dd className="tabular-nums">{formatCurrency(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt>Teslimat{district && ` (${district})`}</dt>
            <dd className="tabular-nums">
              {!district ? (
                <button type="button" onClick={openDistrictModal} className="font-semibold text-primary underline underline-offset-4">İlçe seçin</button>
              ) : !quote ? "…" : !quote.isServed ? "Teslimat yok" : quote.deliveryFee === 0 ? "Ücretsiz" : formatCurrency(quote.deliveryFee)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3 text-lg font-semibold">
            <dt>Toplam</dt><dd className="tabular-nums">{formatCurrency(district && quote ? quote.total : subtotal)}</dd>
          </div>
        </dl>
        {district && quote && !quote.isServed && (
          <p className="text-sm text-destructive">
            {district} için teslimatımız yok.{" "}
            <button type="button" onClick={openDistrictModal} className="font-semibold underline underline-offset-4">Başka ilçe seçin</button>
          </p>
        )}
        {belowMinimum && <p className="text-sm text-destructive">En az sipariş tutarı {formatCurrency(quote.minOrderAmount)}.</p>}
        {blocked || belowMinimum ? (
          <Button size="lg" className="w-full" disabled>Siparişi tamamla</Button>
        ) : (
          <Button asChild size="lg" className="w-full"><Link href={checkoutHref}>Siparişi tamamla</Link></Button>
        )}
        <p className="text-sm text-muted-foreground">Kupon kodunu ödeme adımında girebilirsiniz. Fiyatlara KDV dahildir.</p>
      </section>
    </div>
  );
}
