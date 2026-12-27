"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Trash, WarningCircle, UploadSimple, SpinnerGap, ImageSquare, Star, Tag } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { upsertProduct, deleteProduct, type ProductFormInput } from "@/lib/actions/admin/products";
import { CloudinaryUploadButton } from "@/components/admin/cloudinary-upload-button";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

interface CategoryOption {
  id: string;
  name: string;
}

export interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  compareAtPrice: number | null;
  careInstructions: string;
  occasionTags: string;
  flowerTypeTags: string;
  isActive: boolean;
  isFeatured: boolean;
  showOnHomepage: boolean;
  homepageOrder: number;
  images: string;
  variants: {
    id?: string;
    size: "SMALL" | "MEDIUM" | "LARGE" | "CUSTOM";
    label: string;
    price: number;
    stock: number;
    includesVase: boolean;
  }[];
}

const emptyVariant = {
  size: "MEDIUM" as const,
  label: "",
  price: 0,
  stock: 0,
  includesVase: false,
};

const defaultValues: ProductFormValues = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  compareAtPrice: null,
  careInstructions: "",
  occasionTags: "",
  flowerTypeTags: "",
  isActive: true,
  isFeatured: false,
  showOnHomepage: false,
  homepageOrder: 0,
  images: "",
  variants: [{ ...emptyVariant }],
};

function slugify(text: string) {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u",
    Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u",
  };
  return text
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProductForm({
  categories,
  initialValues,
}: {
  categories: CategoryOption[];
  initialValues?: ProductFormValues;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormValues>(initialValues ?? defaultValues);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialValues));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // İndirim Hesaplayıcı State'leri
  const initialHasDiscount = Boolean(
    initialValues?.compareAtPrice &&
      initialValues.variants?.[0]?.price &&
      Number(initialValues.compareAtPrice) > Number(initialValues.variants[0].price)
  );
  const [hasDiscount, setHasDiscount] = useState<boolean>(initialHasDiscount);
  const [discountMode, setDiscountMode] = useState<"percent" | "amount">("percent");
  const initialPercent =
    initialHasDiscount && initialValues?.compareAtPrice && initialValues.variants?.[0]?.price
      ? String(
          Math.round(
            ((Number(initialValues.compareAtPrice) - Number(initialValues.variants[0].price)) /
              Number(initialValues.compareAtPrice)) *
              100
          )
        )
      : "20";
  const [discountPercentInput, setDiscountPercentInput] = useState<string>(initialPercent);

  const imageList = form.images
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          newUrls.push(data.url);
        }
      } catch (err) {
        console.error("Görsel yükleme hatası:", err);
      }
    }

    if (newUrls.length > 0) {
      const updated = [...imageList, ...newUrls].join(", ");
      setForm((f) => ({ ...f, images: updated }));
    }
    setUploadingImage(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (idxToRemove: number) => {
    const updated = imageList.filter((_, idx) => idx !== idxToRemove).join(", ");
    setForm((f) => ({ ...f, images: updated }));
  };

  const handleNameChange = (name: string) => {
    setForm((f) => ({
      ...f,
      name,
      slug: slugTouched ? f.slug : slugify(name),
    }));
  };

  const updateVariant = (index: number, patch: Partial<ProductFormValues["variants"][number]>) => {
    setForm((f) => {
      const next = [...f.variants];
      next[index] = { ...next[index], ...patch };
      return { ...f, variants: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload: ProductFormInput = {
      ...form,
      images: form.images
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      compareAtPrice: hasDiscount && form.compareAtPrice ? Number(form.compareAtPrice) : null,
    };

    const res = await upsertProduct(payload);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error ?? "Bir hata oluştu");
      return;
    }

    router.push("/admin/urunler");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!form.id) return;
    if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;

    setIsDeleting(true);
    const res = await deleteProduct(form.id);
    setIsDeleting(false);

    if (!res.success) {
      setError(res.error ?? "Ürün silinemedi");
      return;
    }

    router.push("/admin/urunler");
    router.refresh();
  };

  const isEdit = Boolean(form.id);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sol Kolon: Temel Bilgiler ve Görseller */}
        <div className="flex flex-col gap-4 lg:col-span-2 rounded-2xl bg-card p-5 ring-1 ring-border/60">
          <h2 className="font-heading text-lg font-semibold">Temel Bilgiler</h2>

          <div>
            <Label htmlFor="name">Ürün Adı</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="slug">URL (slug)</Label>
            <Input
              id="slug"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((f) => ({ ...f, slug: e.target.value }));
              }}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="description">Açıklama</Label>
            <Textarea
              id="description"
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="careInstructions">Bakım Önerileri (isteğe bağlı)</Label>
            <Textarea
              id="careInstructions"
              rows={2}
              value={form.careInstructions}
              onChange={(e) => setForm((f) => ({ ...f, careInstructions: e.target.value }))}
              className="mt-1.5"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="occasionTags">Occasion Etiketleri (virgülle ayırın)</Label>
              <Input
                id="occasionTags"
                placeholder="dogum-gunu, sevgililer-gunu"
                value={form.occasionTags}
                onChange={(e) => setForm((f) => ({ ...f, occasionTags: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="flowerTypeTags">Çiçek Türü Etiketleri</Label>
              <Input
                id="flowerTypeTags"
                placeholder="gul, orkide"
                value={form.flowerTypeTags}
                onChange={(e) => setForm((f) => ({ ...f, flowerTypeTags: e.target.value }))}
                className="mt-1.5"
              />
            </div>
          </div>

          {/* Ürün Görselleri Yönetimi */}
          <div className="space-y-3 rounded-2xl bg-slate-50/80 border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label className="text-xs font-bold text-slate-800">Ürün Görselleri ({imageList.length})</Label>
                <p className="text-[11px] text-muted-foreground">İlk görsel vitrinde ve ana kartlarda kapak olarak kullanılır.</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="product-images-upload"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1 text-xs rounded-xl bg-white hover:bg-slate-50 cursor-pointer"
                >
                  {uploadingImage ? (
                    <>
                      <SpinnerGap className="h-3.5 w-3.5 animate-spin" />
                      <span>Yükleniyor...</span>
                    </>
                  ) : (
                    <>
                      <UploadSimple className="h-3.5 w-3.5 text-emerald-700" weight="bold" />
                      <span>Fotoğraf Yükle</span>
                    </>
                  )}
                </Button>

                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setMediaPickerOpen(true)}
                  className="text-xs rounded-xl bg-white hover:bg-slate-50 cursor-pointer"
                >
                  Medyadan Seç
                </Button>
              </div>
            </div>

            {/* Görsel Kartları Galerisi */}
            {imageList.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-1">
                {imageList.map((url, idx) => (
                  <div key={idx} className="group relative rounded-xl overflow-hidden border border-slate-200 bg-white aspect-square shadow-2xs">
                    <Image src={url} alt={`Ürün görseli ${idx + 1}`} fill unoptimized className="object-cover" />
                    
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-emerald-700 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-xs">
                        <Star className="h-2.5 w-2.5" weight="fill" />
                        Kapak
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer opacity-80 group-hover:opacity-100"
                      title="Görseli Kaldır"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div>
              <Label htmlFor="images" className="text-[11px] font-semibold text-slate-600">Görsel URL Linkleri (Manuel Düzenleme)</Label>
              <Textarea
                id="images"
                rows={2}
                placeholder="https://..., https://..."
                value={form.images}
                onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))}
                className="mt-1 text-xs font-mono rounded-xl bg-white"
              />
            </div>
          </div>
        </div>

        {/* Sağ Kolon: Kategori, Fiyat, İndirim ve Yayın Ayarları */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border/60">
            <h2 className="font-heading text-lg font-semibold">Yayın & Fiyat Ayarları</h2>
            <div>
              <Label htmlFor="categoryId">Kategori</Label>
              <select
                id="categoryId"
                required
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="mt-1.5 flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
              >
                <option value="" disabled>
                  Kategori seçin
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Fiyatlandırma & İndirim Yönetimi */}
            <div className="space-y-3 rounded-xl bg-slate-50/80 border border-slate-200/90 p-3.5 mt-1">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-xs font-bold text-slate-800">İndirim Uygula</Label>
                  <p className="text-[11px] text-muted-foreground">Ürüne yüzde veya tutar indirimi tanımlayın.</p>
                </div>
                <Switch
                  checked={hasDiscount}
                  onCheckedChange={(checked) => {
                    setHasDiscount(checked);
                    if (!checked) {
                      setForm((f) => ({ ...f, compareAtPrice: null }));
                    } else {
                      const currentPrice = form.variants[0]?.price || 100;
                      const pct = Number(discountPercentInput) || 20;
                      const calculatedOriginal = Math.round((currentPrice / (100 - pct)) * 100);
                      setForm((f) => ({ ...f, compareAtPrice: calculatedOriginal }));
                    }
                  }}
                />
              </div>

              {hasDiscount && (
                <div className="space-y-2.5 pt-2 border-t border-dashed border-slate-200">
                  {/* İndirim Türü Seçimi */}
                  <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 text-xs">
                    <button
                      type="button"
                      onClick={() => setDiscountMode("percent")}
                      className={`flex-1 py-1 rounded-md font-bold transition-all text-center cursor-pointer ${
                        discountMode === "percent" ? "bg-rose-50 text-rose-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Yüzde (%) ile
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountMode("amount")}
                      className={`flex-1 py-1 rounded-md font-bold transition-all text-center cursor-pointer ${
                        discountMode === "amount" ? "bg-rose-50 text-rose-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Eski Fiyat (₺) ile
                    </button>
                  </div>

                  {discountMode === "percent" ? (
                    <div>
                      <Label className="text-[11px] font-bold text-slate-700">İndirim Oranı (%)</Label>
                      <div className="relative mt-1">
                        <Input
                          type="number"
                          min="1"
                          max="99"
                          placeholder="Örn: 20"
                          value={discountPercentInput}
                          onChange={(e) => {
                            const pct = Number(e.target.value);
                            setDiscountPercentInput(e.target.value);
                            if (pct > 0 && pct < 100) {
                              const currentPrice = form.variants[0]?.price || 0;
                              if (currentPrice > 0) {
                                const orig = Math.round((currentPrice / (100 - pct)) * 100);
                                setForm((f) => ({ ...f, compareAtPrice: orig }));
                              }
                            }
                          }}
                          className="rounded-lg text-xs h-8.5 pr-8"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Label className="text-[11px] font-bold text-slate-700">İndirimsiz Liste Fiyatı (₺)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Örn: 1000"
                        value={form.compareAtPrice ?? ""}
                        onChange={(e) => {
                          const val = e.target.value ? Number(e.target.value) : null;
                          setForm((f) => ({ ...f, compareAtPrice: val }));
                        }}
                        className="mt-1 rounded-lg text-xs h-8.5"
                      />
                    </div>
                  )}

                  {/* Canlı İndirim Özeti */}
                  {form.compareAtPrice && form.variants[0]?.price && form.compareAtPrice > form.variants[0].price ? (
                    <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-2.5 text-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Üründe Görünecek:</span>
                        <span className="font-black text-rose-700 text-xs">
                          %{Math.round(((form.compareAtPrice - form.variants[0].price) / form.compareAtPrice) * 100)} İndirim
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 line-through block">₺{form.compareAtPrice}</span>
                        <span className="font-bold text-emerald-800 text-xs">Satış: ₺{form.variants[0].price}</span>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">Aktif</Label>
              <Switch
                id="isActive"
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="isFeatured">Öne Çıkan</Label>
              <Switch
                id="isFeatured"
                checked={form.isFeatured}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="showOnHomepage">Ana Sayfada Göster</Label>
              <Switch
                id="showOnHomepage"
                checked={form.showOnHomepage}
                onCheckedChange={(v) => setForm((f) => ({ ...f, showOnHomepage: v }))}
              />
            </div>
            {form.showOnHomepage && (
              <div>
                <Label htmlFor="homepageOrder">Ana Sayfa Sırası</Label>
                <Input
                  id="homepageOrder"
                  type="number"
                  value={form.homepageOrder}
                  onChange={(e) => setForm((f) => ({ ...f, homepageOrder: Number(e.target.value) }))}
                  className="mt-1.5"
                />
              </div>
            )}
          </div>

          {isEdit && (
            <Button type="button" variant="outline" onClick={handleDelete} className="text-destructive">
              <Trash className="mr-2 h-4 w-4" aria-hidden />
              Ürünü Sil
            </Button>
          )}
        </div>
      </div>

      {/* Alt Bölüm: Varyantlar */}
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border/60">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">Varyantlar & Fiyat</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setForm((f) => ({ ...f, variants: [...f.variants, { ...emptyVariant }] }))
            }
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden />
            Varyant Ekle
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {form.variants.map((variant, i) => (
            <div
              key={i}
              className="grid grid-cols-2 gap-3 rounded-xl border border-border/60 p-3 sm:grid-cols-6 sm:items-end"
            >
              <div className="sm:col-span-2">
                <Label>Etiket</Label>
                <Input
                  placeholder="9 Gül"
                  value={variant.label}
                  onChange={(e) => updateVariant(i, { label: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Boy</Label>
                <select
                  value={variant.size}
                  onChange={(e) =>
                    updateVariant(i, { size: e.target.value as ProductFormValues["variants"][number]["size"] })
                  }
                  className="mt-1 flex h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
                >
                  <option value="SMALL">Küçük</option>
                  <option value="MEDIUM">Orta</option>
                  <option value="LARGE">Büyük</option>
                  <option value="CUSTOM">Özel</option>
                </select>
              </div>
              <div>
                <Label>Satış Fiyatı (₺)</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={variant.price}
                  onChange={(e) => {
                    const newPrice = Number(e.target.value);
                    updateVariant(i, { price: newPrice });
                    if (i === 0 && hasDiscount && discountMode === "percent") {
                      const pct = Number(discountPercentInput) || 20;
                      if (pct > 0 && pct < 100 && newPrice > 0) {
                        const orig = Math.round((newPrice / (100 - pct)) * 100);
                        setForm((f) => ({ ...f, compareAtPrice: orig }));
                      }
                    }
                  }}
                  className="mt-1 font-bold text-emerald-800"
                />
              </div>
              <div>
                <Label>Stok</Label>
                <Input
                  type="number"
                  required
                  value={variant.stock}
                  onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })}
                  className="mt-1"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs">Vazo Dahil</Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={variant.includesVase}
                    onCheckedChange={(v) => updateVariant(i, { includesVase: v })}
                  />
                  {form.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          variants: f.variants.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                      aria-label="Varyantı kaldır"
                    >
                      <Trash className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <WarningCircle className="h-4 w-4 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Kaydediliyor..." : isEdit ? "Değişiklikleri Kaydet" : "Ürünü Oluştur"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={() => router.push("/admin/urunler")}>
          Vazgeç
        </Button>
      </div>

      <MediaPickerModal 
        open={mediaPickerOpen} 
        onOpenChange={setMediaPickerOpen} 
        onSelect={(url) => {
          setForm((f) => ({
            ...f,
            images: f.images ? `${f.images}, ${url}` : url,
          }));
        }} 
      />
    </form>
  );
}
