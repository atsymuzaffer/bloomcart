"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Check, LinkSimple, MagnifyingGlassPlus, MapPin, Minus, Plus, ShareNetwork } from "@phosphor-icons/react/ssr";
import { CARD_LIMIT } from "@/components/home/gift-card-hero";
import { VariantPicker } from "@/components/product/variant-picker";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { Price } from "@/components/shared/price";
import { Rating } from "@/components/shared/rating";
import { useStoreConfig } from "@/components/shared/store-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMounted } from "@/hooks/use-mounted";
import { requestStockAlert } from "@/lib/actions/requests";
import { storeMinutes, timeToMinutes } from "@/lib/commerce/dates";
import { findZone } from "@/lib/commerce/pricing";
import type { AddonData, VariantOption } from "@/lib/data/catalog";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MAX_QUANTITY, toCartItem, useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

export interface ProductDetailData {
  slug: string;
  name: string;
  description: string;
  compareAtPrice: number | null;
  images: { url: string; alt: string | null }[];
  variants: VariantOption[];
  rating: number;
  reviewCount: number;
  addons: AddonData[];
}

export function ProductDetail({ product }: { product: ProductDetailData }) {
  const mounted = useMounted();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const cardMessage = useUIStore((s) => s.cardMessage);
  const setCardMessage = useUIStore((s) => s.setCardMessage);
  const [variantId, setVariantId] = useState((product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id);
  const [quantity, setQuantity] = useState(1);
  const [addonIds, setAddonIds] = useState<string[]>([]);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const soldOut = variant.stock === 0;
  const maxQuantity = Math.min(MAX_QUANTITY, variant.stock);
  const addons = product.addons.filter((addon) => addonIds.includes(addon.id));
  const total = variant.price * quantity + addons.reduce((sum, addon) => sum + addon.price, 0);
  const compareAt = product.compareAtPrice && product.compareAtPrice > variant.price ? product.compareAtPrice : null;

  const addToCart = () => {
    addItem(toCartItem({ ...product, image: product.images[0]?.url ?? null }, variant), quantity, false);
    for (const addon of addons) {
      addItem({ variantId: addon.id, productSlug: "", productName: addon.name, variantLabel: "", price: addon.price, image: addon.image }, 1, false);
    }
    setAddonIds([]);
    setQuantity(1);
    openCart();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      <Gallery images={product.images} name={product.name} slug={product.slug} />

      <div className="lg:py-4">
        <h1 className="font-heading text-4xl font-semibold leading-[1.05] lg:text-5xl">{product.name}</h1>
        {product.reviewCount > 0 && (
          <a href="#yorumlar" className="mt-3 inline-block underline-offset-4 hover:underline"><Rating value={product.rating} count={product.reviewCount} /></a>
        )}
        <Price price={variant.price} compareAtPrice={compareAt} className="mt-4 text-3xl" />
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-slate-700">{product.description}</p>
        {variant.includesVase && <p className="mt-2 font-medium">Vazo fiyata dahildir.</p>}

        <div className="mt-7 space-y-7">
          <VariantPicker name="boy" variants={product.variants} value={variant.id} onChange={(id) => { setVariantId(id); setQuantity(1); }} />

          <DeliveryInfo />

          {!soldOut && product.addons.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Yanına eklemek ister misiniz?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {product.addons.map((addon) => {
                  const checked = addonIds.includes(addon.id);
                  return (
                    <label key={addon.id} className={cn("relative cursor-pointer overflow-hidden rounded-lg border border-input has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring", checked && "border-primary ring-1 ring-primary")}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setAddonIds(checked ? addonIds.filter((id) => id !== addon.id) : [...addonIds, addon.id])}
                        className="sr-only"
                      />
                      <span className="relative block aspect-square bg-mist">
                        {addon.image && <Image src={addon.image} alt="" fill sizes="150px" className="object-cover" />}
                        {checked && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-primary text-white"><Check className="size-4" weight="bold" /></span>}
                      </span>
                      <span className="block px-2.5 py-2 text-sm">
                        <span className="block font-medium">{addon.name}</span>
                        <span className="tabular-nums text-muted-foreground">+{formatCurrency(addon.price)}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {!soldOut && (
            <div>
              <label htmlFor="urun-kart-notu" className="mb-2 block text-sm font-medium">Kart notu (isteğe bağlı)</label>
              <textarea
                id="urun-kart-notu"
                rows={3}
                maxLength={CARD_LIMIT}
                value={mounted ? cardMessage : ""}
                onChange={(event) => setCardMessage(event.target.value)}
                placeholder="Çiçeğin yanında gidecek notu yazın"
                className="gift-card w-full resize-none px-5 py-4 font-hand text-2xl leading-tight outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p className="mt-2 text-sm text-muted-foreground">Ödeme adımında değiştirebilirsiniz.</p>
            </div>
          )}

          {soldOut ? (
            <StockAlertForm key={variant.id} variantId={variant.id} />
          ) : (
            <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-border bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:border-0 lg:p-0">
              <div className="flex shrink-0 items-center rounded-full border border-input" role="group" aria-label="Adet">
                <button type="button" aria-label="Adedi azalt" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="grid size-12 place-items-center rounded-full hover:bg-secondary disabled:opacity-40"><Minus className="size-4" /></button>
                <span className="w-5 text-center tabular-nums" aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Adedi artır" disabled={quantity >= maxQuantity} onClick={() => setQuantity(quantity + 1)} className="grid size-12 place-items-center rounded-full hover:bg-secondary disabled:opacity-40"><Plus className="size-4" /></button>
              </div>
              <Button size="lg" className="h-[3.125rem] flex-1 px-4" onClick={addToCart}>Sepete ekle, {formatCurrency(total)}</Button>
            </div>
          )}
          {!soldOut && variant.stock <= 5 && <p className="font-medium text-accent">Stokta {variant.stock} adet kaldı.</p>}
          <ShareButton title={product.name} />
        </div>
      </div>
    </div>
  );
}

function Gallery({ images, name, slug }: { images: ProductDetailData["images"]; name: string; slug: string }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const image = images[index];
  return (
    <div className="lg:sticky lg:top-40 lg:self-start">
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-mist sm:aspect-square lg:aspect-4/5">
        {image && (
          <button type="button" onClick={() => setZoomed(true)} aria-label="Görseli büyüt" className="group absolute inset-0 cursor-zoom-in">
            <Image src={image.url} alt={image.alt ?? name} fill preload sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
            <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-white"><MagnifyingGlassPlus className="size-5" /></span>
          </button>
        )}
        <FavoriteButton slug={slug} name={name} className="absolute right-4 top-4 size-11" />
      </div>
      {images.length > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto p-1">
          {images.map((item, i) => (
            <li key={item.url}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`${i + 1}. görsel`} aria-current={i === index} className="relative block h-24 w-20 overflow-hidden rounded-lg bg-mist aria-[current=true]:ring-2 aria-[current=true]:ring-primary">
                <Image src={item.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="p-2 sm:max-w-3xl">
          <DialogTitle className="sr-only">{name}</DialogTitle>
          {image && <Image src={image.url} alt={image.alt ?? name} width={1200} height={1500} className="max-h-[84vh] w-full rounded-xl object-contain" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DeliveryInfo() {
  const mounted = useMounted();
  const { zones } = useStoreConfig();
  const city = useUIStore((s) => s.city);
  const district = useUIStore((s) => s.district);
  const openDistrictModal = useUIStore((s) => s.openDistrictModal);
  const zone = mounted ? findZone(zones, city, district) : null;
  const sameDay = zone && storeMinutes() < (timeToMinutes(zone.sameDayCutoffTime) ?? 0);
  return (
    <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4">
      <MapPin className="mt-0.5 size-5 shrink-0 text-primary" weight="fill" />
      <div className="flex-1">
        {zone ? (
          <>
            <p className="font-medium">{district}: {sameDay ? "bugün teslim edebiliriz" : "en erken yarın teslim ederiz"}</p>
            <p className="text-slate-700">
              Teslimat ücreti {zone.fee > 0 ? formatCurrency(zone.fee) : "yok"}. Aynı gün için son sipariş saati {zone.sameDayCutoffTime}.
            </p>
          </>
        ) : (
          <p>Teslimat gününü ve ücretini görmek için ilçenizi seçin.</p>
        )}
      </div>
      <button type="button" onClick={openDistrictModal} className="font-semibold text-primary underline underline-offset-4">{zone ? "Değiştir" : "Seç"}</button>
    </div>
  );
}

function StockAlertForm({ variantId }: { variantId: string }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; error?: string }>();
  if (result?.success) {
    return <p role="status" className="rounded-xl bg-emerald-50 p-4">Tamam. Stoğa girdiğinde e-posta göndereceğiz.</p>;
  }
  return (
    <form
      className="rounded-xl bg-secondary p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const email = String(new FormData(event.currentTarget).get("email"));
        startTransition(async () => setResult(await requestStockAlert(variantId, email)));
      }}
    >
      <p className="font-heading text-lg font-semibold">Bu seçenek tükendi</p>
      <label htmlFor="stok-eposta" className="mt-1 block text-muted-foreground">E-postanızı bırakın, stoğa girince haber verelim.</label>
      <div className="mt-3 flex gap-2">
        <Input id="stok-eposta" name="email" type="email" required autoComplete="email" placeholder="E-posta adresiniz" />
        <Button type="submit" className="h-11" disabled={pending}>Haber ver</Button>
      </div>
      {result?.error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{result.error}</p>}
    </form>
  );
}

function ShareButton({ title }: { title: string }) {
  const mounted = useMounted();
  const [copied, setCopied] = useState(false);
  const canShare = mounted && "share" in navigator;
  const share = async () => {
    try {
      if (canShare) await navigator.share({ title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
      }
    } catch {
      // Paylaşım penceresi kapatıldı
    }
  };
  return (
    <button type="button" onClick={share} className="flex items-center gap-2 font-medium text-slate-700 underline-offset-4 hover:underline">
      {canShare ? <ShareNetwork className="size-5" /> : <LinkSimple className="size-5" />}
      {copied ? "Bağlantı kopyalandı" : canShare ? "Paylaş" : "Bağlantıyı kopyala"}
    </button>
  );
}
