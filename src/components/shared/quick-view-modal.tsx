"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { VariantPicker } from "@/components/product/variant-picker";
import { Price } from "@/components/shared/price";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProductCardData } from "@/lib/data/catalog";
import { toCartItem, useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

export function QuickViewModal() {
  const product = useUIStore((s) => s.quickViewProduct);
  const close = useUIStore((s) => s.closeQuickView);
  return (
    <Dialog open={product !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="p-5 sm:max-w-3xl sm:p-6">{product && <QuickView product={product} close={close} />}</DialogContent>
    </Dialog>
  );
}

function QuickView({ product, close }: { product: ProductCardData; close: () => void }) {
  const addItem = useCartStore((s) => s.addItem);
  const [variantId, setVariantId] = useState((product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  return (
    <div className="grid gap-6 text-base sm:grid-cols-[2fr_3fr]">
      <div className="relative hidden aspect-4/5 overflow-hidden rounded-xl bg-mist sm:block">
        {product.image && <Image src={product.image} alt="" fill sizes="280px" className="object-cover" />}
      </div>
      <div className="flex flex-col gap-4">
        <DialogTitle className="pr-8 font-heading text-2xl font-semibold leading-tight">{product.name}</DialogTitle>
        <Price price={variant.price} className="text-xl" />
        <DialogDescription className="line-clamp-3 text-base">{product.description}</DialogDescription>
        <VariantPicker name="hizli-boy" variants={product.variants} value={variant.id} onChange={setVariantId} />
        <div className="mt-auto space-y-2 pt-2">
          <Button size="lg" className="w-full" disabled={variant.stock === 0} onClick={() => { close(); addItem(toCartItem(product, variant)); }}>
            {variant.stock === 0 ? "Bu boy tükendi" : "Sepete ekle"}
          </Button>
          <Button asChild variant="link" className="w-full"><Link href={`/urun/${product.slug}`} onClick={close}>Tüm ayrıntılar</Link></Button>
        </div>
      </div>
    </div>
  );
}
