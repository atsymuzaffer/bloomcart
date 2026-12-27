"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Check, Gift } from "@phosphor-icons/react/ssr";
import { formatCurrency } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";

export interface AddonItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export const ADDON_ITEMS: AddonItem[] = [
  {
    id: "addon-chocolate",
    name: "Lüks Belçika Çikolatası Kutusu (16 Adet)",
    price: 250,
    category: "Çikolata",
    image: "/images/placeholder.svg",
  },
  {
    id: "addon-teddy",
    name: "Sevimli Peluş Ayıcık (25 cm)",
    price: 320,
    category: "Peluş",
    image: "/images/placeholder.svg",
  },
  {
    id: "addon-vase",
    name: "Özel Tasarım Kristal Cam Vazo",
    price: 220,
    category: "Aksesuar",
    image: "/images/placeholder.svg",
  },
  {
    id: "addon-candle",
    name: "Vanilya & Lavanta Kokulu Soya Mum",
    price: 180,
    category: "Mum",
    image: "/images/placeholder.svg",
  },
];

export function CrossSellAddons({ dynamicAddons }: { dynamicAddons?: { id: string; name: string; price: number; image: string | null }[] }) {
  const addItem = useCartStore((s) => s.addItem);
  const [addedAddons, setAddedAddons] = useState<string[]>([]);

  // Database'deki güncel ekstraları kullan
  const displayItems: AddonItem[] = (dynamicAddons ?? []).map((a) => ({
    id: a.id,
    name: a.name,
    price: a.price,
    image: a.image || "/images/placeholder.svg",
    category: "Ekstra",
  }));

  const handleAddAddon = (addon: AddonItem) => {
    if (addedAddons.includes(addon.id)) return;

    addItem({
      variantId: addon.id,
      productSlug: "ekstra-hediyeler",
      productName: addon.name,
      variantLabel: addon.category,
      price: addon.price,
      image: addon.image,
    });

    setAddedAddons((prev) => [...prev, addon.id]);
  };

  if (displayItems.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 mt-6">
      <div className="flex items-center gap-2 mb-3">
        <Gift className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-bold text-slate-900">
          Çiçeğinizin Yanına Ek Hediye Ekleyin
        </h3>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Siparişinizi tamamlayacak özel çikolata, peluş veya vazo seçenekleri.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {displayItems.map((addon) => {
          const isAdded = addedAddons.includes(addon.id);
          return (
            <div
              key={addon.id}
              className="flex flex-col justify-between rounded-xl bg-white border border-slate-200 p-2.5 shadow-2xs hover:border-primary/40 transition-all"
            >
              <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-slate-100 mb-2">
                <Image
                  src={addon.image}
                  alt={addon.name}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-900 line-clamp-2 leading-tight">
                    {addon.name}
                  </p>
                  <p className="text-xs font-bold text-primary mt-1">
                    +{formatCurrency(addon.price)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddAddon(addon)}
                  disabled={isAdded}
                  className={`mt-2.5 w-full py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    isAdded
                      ? "bg-emerald-100 text-emerald-800 cursor-default"
                      : "bg-slate-900 text-white hover:bg-primary shadow-2xs"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Eklendi</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3" />
                      <span>Ekle</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
