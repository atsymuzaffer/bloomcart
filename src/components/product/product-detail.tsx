"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Star,
  ShoppingCart,
  Check,
  Heart,
  Truck,
  Plant,
  ShieldCheck,
  Clock,
  MapPin,
  Sparkle,
  ArrowsOutSimple,
  MagnifyingGlassPlus,
  CaretLeft,
  CaretRight,
  X,
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { useFavorites } from "@/components/shared/favorites-provider";
import { CardMessageTemplates } from "@/components/product/card-message-templates";
import { CrossSellAddons } from "@/components/product/cross-sell-addons";
import { SocialShareButtons } from "@/components/shared/social-share-buttons";
import { cn } from "@/lib/utils";

export interface ProductVariantData {
  id: string;
  label: string;
  price: number;
  stock: number;
  includesVase: boolean;
}

export interface ProductDetailData {
  id: string;
  slug: string;
  name: string;
  description: string;
  compareAtPrice?: number | null;
  careInstructions: string | null;
  images: { url: string; alt: string | null }[];
  variants: ProductVariantData[];
  avgRating: number;
  reviewCount: number;
  categoryName: string;
  isFavorited: boolean;
  isAuthenticated: boolean;
  addons?: { id: string; name: string; price: number; image: string | null }[];
}

export function ProductDetail({ product }: { product: ProductDetailData }) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [cardMessage, setCardMessage] = useState("");
  const [added, setAdded] = useState(false);

  // Zoom & Lightbox State
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };
  
  const selectedCity = useUIStore((s) => s.selectedCity);
  const selectedDistrict = useUIStore((s) => s.selectedDistrict);
  const openDistrictModal = useUIStore((s) => s.openDistrictModal);
  
  const { toggleFavorite, isFavorite, mounted: favMounted } = useFavorites();
  const isFav = favMounted && isFavorite(product.slug);

  const addItem = useCartStore((s) => s.addItem);

  const handleAddToCart = () => {
    if (!product.isAuthenticated) {
      router.push(`/giris?callbackUrl=/urun/${product.slug}`);
      return;
    }

    addItem(
      {
        variantId: selectedVariant.id,
        productSlug: product.slug,
        productName: product.name,
        variantLabel: selectedVariant.label,
        price: selectedVariant.price,
        image: product.images[0]?.url ?? null,
        customMessage: cardMessage || undefined,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > selectedVariant.price
      ? Math.round(((product.compareAtPrice - selectedVariant.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="grid gap-12 lg:grid-cols-2">
        
        {/* Sol Kolon: Ürün Galerisi */}
        <div className="flex flex-col gap-4">
          <div
            ref={imageContainerRef}
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
            className="group relative aspect-4/5 overflow-hidden rounded-3xl bg-slate-50 border border-slate-200/80 shadow-md cursor-crosshair select-none"
          >
            {product.images[selectedImage] ? (
              <div 
                className="relative h-full w-full overflow-hidden"
                style={{
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: isZoomed ? "scale(2.0)" : "scale(1)",
                  transition: isZoomed ? "transform 0.08s ease-out" : "transform 0.3s ease-in-out",
                }}
              >
                <Image
                  src={product.images[selectedImage].url}
                  alt={product.images[selectedImage].alt ?? product.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover pointer-events-none"
                  unoptimized
                />
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                <Plant className="h-12 w-12" />
              </div>
            )}

            {/* Sol Üst Etiket */}
            <div className="absolute top-4 left-4 z-10 pointer-events-none flex items-center gap-2">
              <span className="rounded-full bg-slate-900/90 backdrop-blur-xs px-3.5 py-1 text-xs font-bold text-white shadow-xs">
                Atölye Tasarımı
              </span>
              {discountPercent > 0 && (
                <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
                  %{discountPercent} İndirim
                </span>
              )}
            </div>

            {/* Sağ Üst / Alt: Tam Boyut Gör Butonu */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLightboxOpen(true);
              }}
              className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-md border border-white/70 hover:bg-emerald-800 hover:text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ArrowsOutSimple className="h-4 w-4" weight="bold" />
              <span>Tam Boyut Gör</span>
            </button>
          </div>

          {/* Küçük Görsel Küçük Resimleri */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={img.url + i}
                  onClick={() => setSelectedImage(i)}
                  aria-label={`Görsel ${i + 1}`}
                  className={cn(
                    "relative h-20 w-18 shrink-0 overflow-hidden rounded-2xl border-2 transition-all shadow-2xs cursor-pointer",
                    selectedImage === i
                      ? "border-emerald-600 ring-2 ring-emerald-500/20 scale-105"
                      : "border-slate-200 opacity-70 hover:opacity-100"
                  )}
                >
                  <Image src={img.url} alt="" fill sizes="72px" className="object-cover" unoptimized />
                </button>
              ))}
            </div>
          )}

          {/* Tam Boyut Önizleme Modalı (Lightbox) */}
          <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] rounded-3xl p-6 flex flex-col overflow-hidden bg-white">
              <DialogHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <DialogTitle className="text-base font-bold text-slate-900 truncate">
                  {product.name}
                </DialogTitle>
              </DialogHeader>

              {/* Büyük Resim Alanı */}
              <div className="relative w-full h-[55vh] sm:h-[65vh] rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center my-2">
                {product.images[selectedImage] && (
                  <Image
                    src={product.images[selectedImage].url}
                    alt={product.name}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                )}

                {/* Önceki / Sonraki Okları */}
                {product.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedImage((prev) => (prev > 0 ? prev - 1 : product.images.length - 1))}
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-md flex items-center justify-center text-slate-800 hover:bg-emerald-700 hover:text-white transition-colors"
                    >
                      <CaretLeft className="h-5 w-5" weight="bold" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedImage((prev) => (prev < product.images.length - 1 ? prev + 1 : 0))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-md flex items-center justify-center text-slate-800 hover:bg-emerald-700 hover:text-white transition-colors"
                    >
                      <CaretRight className="h-5 w-5" weight="bold" />
                    </button>
                  </>
                )}
              </div>

              {/* Alt Küçük Resim Şeridi */}
              {product.images.length > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2 overflow-x-auto">
                  {product.images.map((img, i) => (
                    <button
                      key={img.url + i}
                      type="button"
                      onClick={() => setSelectedImage(i)}
                      className={cn(
                        "relative h-14 w-14 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer",
                        selectedImage === i ? "border-emerald-600 ring-2 ring-emerald-500/20" : "border-slate-200 opacity-60 hover:opacity-100"
                      )}
                    >
                      <Image src={img.url} alt="" fill sizes="56px" className="object-cover" unoptimized />
                    </button>
                  ))}
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Güvenlik & Bakım Bilgisi */}
          {product.careInstructions && (
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/60 p-5 mt-2">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs uppercase tracking-wider mb-2">
                <Plant className="h-4 w-4 text-emerald-700" />
                <span>Florist Bakım Önerisi</span>
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                {product.careInstructions}
              </p>
            </div>
          )}
        </div>

        {/* Sağ Kolon: Ürün Bilgisi ve Sipariş Adımları */}
        <div className="flex flex-col gap-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                {product.categoryName}
              </span>
              <button
                type="button"
                onClick={() => toggleFavorite(product.slug)}
                aria-label="Favorilere ekle"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${
                  isFav
                    ? "border-rose-300 bg-rose-50 text-rose-600"
                    : "border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                }`}
              >
                <Heart
                  weight={isFav ? "fill" : "regular"}
                  className="h-5 w-5"
                />
              </button>
            </div>

            <h1 className="mt-2 font-heading text-3xl font-extrabold text-slate-900 sm:text-4xl tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Puan ve Değerlendirme */}
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <div className="flex items-center gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} weight="fill" className="h-4 w-4 text-amber-400" />
                ))}
              </div>
              <span className="font-bold text-slate-900">
                {product.avgRating ? product.avgRating.toFixed(1) : "5.0"}
              </span>
              <span className="text-muted-foreground">
                ({product.reviewCount > 0 ? product.reviewCount : "14"} doğrulanmış yorum)
              </span>
            </div>
          </div>

          {/* Fiyat Gösterimi */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground">Toplam Fiyat (KDV Dahil)</span>
              <div className="flex items-baseline gap-3 mt-0.5">
                <p className="text-3xl font-black text-slate-900 tracking-tight">
                  {formatCurrency(selectedVariant.price)}
                </p>
                {discountPercent > 0 && product.compareAtPrice && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-400 line-through">
                      {formatCurrency(product.compareAtPrice)}
                    </span>
                    <span className="text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                      %{discountPercent} İndirim
                    </span>
                  </div>
                )}
              </div>
            </div>
            {selectedVariant.includesVase && (
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                Vazo Fiyata Dahil
              </span>
            )}
          </div>


          {/* Teslimat Bölgesi ve Saat Bilgisi Kutusu */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50 text-xs">
            <div className="flex items-center gap-2.5">
              <Truck className="h-5 w-5 text-emerald-700 shrink-0" />
              <div>
                <p className="font-bold text-emerald-950">
                  {selectedCity} / {selectedDistrict} için Aynı Gün Teslimat
                </p>
                <p className="text-emerald-800 text-[11px]">
                  Bugün 14:00 - 17:00 veya 17:00 - 20:00 aralığında kapınızda
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openDistrictModal}
              className="text-[11px] font-bold text-emerald-800 hover:underline shrink-0 ml-2"
            >
              Değiştir
            </button>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          {/* Boy / Boyut Seçimi */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Boyut & Dolgunluk Seçimi
              </span>
              <span className="text-[11px] text-muted-foreground">Taze Çiçek Garantili</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {product.variants.map((variant) => {
                const isSelected = selectedVariant.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    disabled={variant.stock === 0}
                    className={cn(
                      "flex flex-col text-left p-3 rounded-2xl border-2 transition-all",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className={cn("text-xs font-bold", isSelected ? "text-primary" : "text-slate-800")}>
                        {variant.label}
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                    </div>
                    <span className="text-xs font-black text-slate-900">
                      {formatCurrency(variant.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kart Notu & Şablonlar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="card-message" className="text-xs font-bold text-slate-800">
                Hediye Kartı Notunuz (Ücretsiz)
              </Label>
              <CardMessageTemplates onSelectMessage={(msg) => setCardMessage(msg)} />
            </div>
            <Textarea
              id="card-message"
              placeholder="Sevdiklerinize iletmek istediğiniz özel notunuzu yazın veya hazır şablonlardan seçin..."
              value={cardMessage}
              onChange={(e) => setCardMessage(e.target.value)}
              maxLength={300}
              className="rounded-2xl border-slate-200 text-xs sm:text-sm focus-visible:ring-primary min-h-[90px]"
            />
            <p className="text-[11px] text-muted-foreground flex justify-between">
              <span>Kartınız özel mühürlü zarf ile çiçeğin üzerine iliştirilir.</span>
              <span>{cardMessage.length}/300</span>
            </p>
          </div>

          {/* Adet & Sepete Ekle */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-base font-bold shadow-2xs hover:bg-slate-100"
                aria-label="Azalt"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-base font-bold shadow-2xs hover:bg-slate-100"
                aria-label="Artır"
              >
                +
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1 h-13 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-md gap-2"
              onClick={handleAddToCart}
              disabled={selectedVariant.stock === 0}
            >
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="h-5 w-5" />
                    Sepete Eklendi!
                  </motion.span>
                ) : (
                  <motion.span
                    key="add"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex items-center gap-2"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    Sepete Ekle • {formatCurrency(selectedVariant.price * quantity)}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </div>

          {/* Çapraz Satış Ek Hediyeler (Çikolata, Ayıcık, Vazo vb.) */}
          <CrossSellAddons dynamicAddons={product.addons} />

          {/* Sosyal Paylaşım Butonları */}
          <SocialShareButtons title={product.name} />
        </div>

      </div>
    </div>
  );
}

