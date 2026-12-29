"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash } from "@phosphor-icons/react/ssr";
import { formatCurrency } from "@/lib/format";
import { MAX_QUANTITY, useCartStore, type CartItem } from "@/store/cart-store";

export function CartLine({
  item,
  unitPrice = item.price,
  warning,
  onNavigate,
}: {
  item: CartItem;
  unitPrice?: number;
  warning?: string | null;
  onNavigate?: () => void;
}) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const step = "grid size-9 place-items-center rounded-full hover:bg-secondary disabled:opacity-40";
  return (
    <li className="flex gap-4 py-5">
      <div className="relative aspect-4/5 w-20 shrink-0 overflow-hidden rounded-lg bg-mist sm:w-24">
        {item.image && <Image src={item.image} alt="" fill sizes="96px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {item.productSlug ? (
              <Link href={`/urun/${item.productSlug}`} onClick={onNavigate} className="font-medium underline-offset-4 hover:underline">
                {item.productName}
              </Link>
            ) : (
              <p className="font-medium">{item.productName}</p>
            )}
            {item.variantLabel && <p className="text-sm text-muted-foreground">{item.variantLabel}</p>}
          </div>
          <button type="button" onClick={() => removeItem(item.variantId)} aria-label={`${item.productName}: sepetten çıkar`} className="-mr-2 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground">
            <Trash className="size-5" />
          </button>
        </div>
        {warning && <p className="mt-1 text-sm font-medium text-destructive">{warning}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center rounded-full border border-border">
            <button type="button" className={step} aria-label="Adedi azalt" onClick={() => updateQuantity(item.variantId, item.quantity - 1)}>
              <Minus className="size-4" />
            </button>
            <span className="w-6 text-center tabular-nums" aria-live="polite">{item.quantity}</span>
            <button type="button" className={step} aria-label="Adedi artır" disabled={item.quantity >= MAX_QUANTITY} onClick={() => updateQuantity(item.variantId, item.quantity + 1)}>
              <Plus className="size-4" />
            </button>
          </div>
          <span className="font-semibold tabular-nums">{formatCurrency(unitPrice * item.quantity)}</span>
        </div>
      </div>
    </li>
  );
}
