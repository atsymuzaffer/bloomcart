"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CartQuote } from "@/lib/actions/checkout";
import { formatCurrency } from "@/lib/format";
import type { CartItem } from "@/store/cart-store";

export function OrderSummary({
  items, quote, district, couponCode, onCouponChange, couponError,
}: {
  items: CartItem[];
  quote: CartQuote | null;
  district: string;
  couponCode: string;
  onCouponChange: (code: string) => void;
  couponError: string | null;
}) {
  const [draft, setDraft] = useState("");
  const lines = new Map(quote?.lines.map((line) => [line.id, line]));
  const subtotal = quote?.subtotal ?? items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const problem = couponError ?? (couponCode ? quote?.couponError : null);
  const row = "flex justify-between gap-4";

  const applyCoupon = () => draft.trim() && onCouponChange(draft.trim().toUpperCase());

  return (
    <section aria-label="Sipariş özeti">
      <div className="flex items-baseline justify-between">
        <h2 className="font-heading text-xl font-semibold">Siparişiniz</h2>
        <Link href="/sepet" className="font-medium text-primary underline underline-offset-4">Düzenle</Link>
      </div>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.variantId} className="flex items-center gap-3">
            <span className="relative aspect-4/5 w-12 shrink-0 overflow-hidden rounded-md bg-mist">
              {item.image && <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{item.productName}</span>
              <span className="text-sm text-muted-foreground">{item.quantity} adet{item.variantLabel && `, ${item.variantLabel}`}</span>
            </span>
            <span className="tabular-nums">{formatCurrency((lines.get(item.variantId)?.unitPrice ?? item.price) * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-border pt-5">
        {couponCode && !problem ? (
          <p className="flex items-center justify-between rounded-lg bg-white px-4 py-2.5">
            <span><strong className="font-semibold">{couponCode}</strong> uygulandı</span>
            <button type="button" aria-label="Kuponu kaldır" onClick={() => onCouponChange("")} className="-mr-2 grid size-9 place-items-center rounded-full hover:bg-secondary"><X className="size-4" /></button>
          </p>
        ) : (
          <>
            <label htmlFor="couponCode" className="mb-1.5 block text-sm font-medium">Kupon kodu</label>
            <div className="flex gap-2">
              <Input
                id="couponCode"
                autoComplete="off"
                autoCapitalize="characters"
                defaultValue={couponCode}
                aria-invalid={Boolean(problem) || undefined}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applyCoupon(); } }}
              />
              <Button type="button" variant="outline" className="h-11" onClick={applyCoupon}>Uygula</Button>
            </div>
            {problem && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{problem}</p>}
          </>
        )}
      </div>

      <dl className="mt-5 space-y-2 border-t border-border pt-5 tabular-nums">
        <div className={row}><dt>Ara toplam</dt><dd>{formatCurrency(subtotal)}</dd></div>
        {quote && quote.discount > 0 && <div className={`${row} text-accent`}><dt>İndirim</dt><dd>−{formatCurrency(quote.discount)}</dd></div>}
        <div className={row}>
          <dt>Teslimat</dt>
          <dd>{!district || !quote ? "İlçe seçince" : !quote.isServed ? "Teslimat yok" : quote.deliveryFee === 0 ? "Ücretsiz" : formatCurrency(quote.deliveryFee)}</dd>
        </div>
        <div className={`${row} items-baseline border-t border-border pt-3 text-xl font-semibold`}><dt>Toplam</dt><dd>{formatCurrency(quote?.total ?? subtotal)}</dd></div>
      </dl>
      <p className="mt-1 text-sm text-muted-foreground">KDV dahil</p>
    </section>
  );
}
