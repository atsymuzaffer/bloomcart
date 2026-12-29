"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { upsertAddon, deleteAddon } from "@/lib/actions/admin/addons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageUploadInput } from "@/components/admin/image-upload-input";
import {
  Plus,
  PencilSimple,
  Trash,
  Globe,
  TreeStructure,
  Tag,
  Gift,
  MagnifyingGlass,
  } from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";

interface CategoryData {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

interface ProductData {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
}

interface AddonData {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  image: string | null;
  isActive: boolean;
  targetType: string;
  categories?: { category: CategoryData }[];
  products?: { product: ProductData }[];
}

const emptyForm = {
  id: undefined as string | undefined,
  name: "",
  description: "",
  price: 0,
  image: "",
  isActive: true,
  targetType: "ALL" as "ALL" | "CATEGORY" | "PRODUCT",
  categoryIds: [] as string[],
  productIds: [] as string[],
};

export function AddonManager({
  initialAddons,
  categories,
  products,
}: {
  initialAddons: AddonData[];
  categories: CategoryData[];
  products: ProductData[];
}) {
  const [addons] = useState<AddonData[]>(initialAddons);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addonSearch, setAddonSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  const filteredAddons = useMemo(() => {
    if (!addonSearch.trim()) return addons;
    const q = addonSearch.toLowerCase().trim();
    return addons.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.description || "").toLowerCase().includes(q)
    );
  }, [addons, addonSearch]);

  // Kategori Ağacı Hiyerarşisi Oluşturma
  const categoryTree = useMemo(() => {
    const parentMap = new Map<string | null, CategoryData[]>();
    categories.forEach((cat) => {
      const list = parentMap.get(cat.parentId) || [];
      list.push(cat);
      parentMap.set(cat.parentId, list);
    });

    const result: { cat: CategoryData; depth: number; path: string }[] = [];

    function traverse(parentId: string | null, depth: number, currentPath: string) {
      const children = parentMap.get(parentId) || [];
      children.forEach((child) => {
        const path = currentPath ? `${currentPath} → ${child.name}` : child.name;
        result.push({ cat: child, depth, path });
        traverse(child.id, depth + 1, path);
      });
    }

    traverse(null, 0, "");
    return result;
  }, [categories]);

  // Filtrelenmiş ürünler
  const filteredProducts = useMemo(() => {
    if (!productSearch) return products.slice(0, 40);
    const q = productSearch.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, productSearch]);

  const openCreate = () => {
    setForm(emptyForm);
    setProductSearch("");
    setOpen(true);
  };

  const openEdit = (addon: AddonData) => {
    setForm({
      id: addon.id,
      name: addon.name,
      description: addon.description ?? "",
      price: Number(addon.price),
      image: addon.image ?? "",
      isActive: addon.isActive,
      targetType: addon.targetType as "ALL" | "CATEGORY" | "PRODUCT",
      categoryIds: addon.categories?.map((c) => c.category.id) || [],
      productIds: addon.products?.map((p) => p.product.id) || [],
    });
    setProductSearch("");
    setOpen(true);
  };

  const toggleCategorySelection = (catId: string) => {
    setForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      return {
        ...prev,
        categoryIds: exists
          ? prev.categoryIds.filter((id) => id !== catId)
          : [...prev.categoryIds, catId],
      };
    });
  };

  const toggleProductSelection = (productId: string) => {
    setForm((prev) => {
      const exists = prev.productIds.includes(productId);
      return {
        ...prev,
        productIds: exists
          ? prev.productIds.filter((id) => id !== productId)
          : [...prev.productIds, productId],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await upsertAddon({
      id: form.id,
      name: form.name,
      description: form.description || undefined,
      price: form.price,
      image: form.image || undefined,
      isActive: form.isActive,
      targetType: form.targetType,
      categoryIds: form.categoryIds,
      productIds: form.productIds,
    });
    setIsSubmitting(false);
    // Hata varsa form açık kalır, girilenler kaybolmaz
    if (!result.success) {
      alert("error" in result && result.error ? result.error : "Ekstra kaydedilemedi.");
      return;
    }
    setOpen(false);
    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu ekstra ürünü silmek istediğinize emin misiniz?")) return;
    await deleteAddon(id);
    window.location.reload();
  };

  return (
    <div className="space-y-5">
      {/* Arama Barı & Buton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-xl border border-border">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={addonSearch}
            onChange={(e) => setAddonSearch(e.target.value)}
            placeholder="Ekstra ürün adı veya açıklama ile ara..."
            className="pl-10 rounded-xl text-sm h-10 border-border bg-secondary"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-muted-foreground bg-secondary px-3.5 py-2 rounded-xl">
            {filteredAddons.length} / {addons.length} Ekstra
          </span>
          <Button
            onClick={openCreate}
            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm gap-2 h-10 px-5 "
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Ekstra Ekle</span>
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">Görsel</TableHead>
              <TableHead>Ekstra Adı</TableHead>
              <TableHead>Fiyat</TableHead>
              <TableHead>Hedef / Kapsam</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead className="text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAddons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <Gift className="h-8 w-8 mx-auto mb-2 opacity-40 text-muted-foreground" />
                  Aramanıza uygun ekstra ürün bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredAddons.map((addon) => (
                <TableRow key={addon.id}>
                  {/* Görsel */}
                  <TableCell>
                    <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-secondary border border-border shrink-0">
                      {addon.image ? (
                        <Image
                          src={addon.image}
                          alt={addon.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Gift className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Ad & Açıklama */}
                  <TableCell>
                    <div className="font-bold text-foreground">{addon.name}</div>
                    {addon.description && (
                      <div className="text-sm text-muted-foreground max-w-xs truncate">
                        {addon.description}
                      </div>
                    )}
                  </TableCell>

                  {/* Fiyat */}
                  <TableCell className="font-semibold text-foreground text-sm">
                    {formatCurrency(Number(addon.price))}
                  </TableCell>

                  {/* Hedef / Kapsam Badge */}
                  <TableCell>
                    {addon.targetType === "CATEGORY" ? (
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-md w-fit">
                          <TreeStructure className="h-3 w-3" />
                          Kategori Ağacı ({addon.categories?.length || 0})
                        </span>
                        <span className="text-sm text-muted-foreground max-w-xs truncate">
                          {addon.categories?.map((c) => c.category.name).join(", ") || "Kategori seçilmemiş"}
                        </span>
                      </div>
                    ) : addon.targetType === "PRODUCT" ? (
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-purple-700 bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-md w-fit">
                          <Tag className="h-3 w-3" />
                          Özel Ürünler ({addon.products?.length || 0})
                        </span>
                        <span className="text-sm text-muted-foreground max-w-xs truncate">
                          {addon.products?.map((p) => p.product.name).join(", ") || "Ürün seçilmemiş"}
                        </span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                        <Globe className="h-3 w-3" />
                        Tüm Sitede Geçerli
                      </span>
                    )}
                  </TableCell>

                  {/* Durum */}
                  <TableCell>
                    {addon.isActive ? (
                      <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        Aktif
                      </span>
                    ) : (
                      <span className="text-sm font-bold text-muted-foreground bg-secondary px-2.5 py-1 rounded-full border border-border">
                        Pasif
                      </span>
                    )}
                  </TableCell>

                  {/* İşlemler */}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(addon)}
                        className="h-8 w-8 text-muted-foreground hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                      >
                        <PencilSimple className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(addon.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Ekstra Ekle / Düzenle Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              {form.id ? "Ekstra Ürünü Düzenle" : "Yeni Ekstra Ürün Ekle"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 mt-3">
            {/* Ad ve Fiyat */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="addon-name" className="text-sm font-bold text-foreground">Ekstra Adı *</Label>
                <Input
                  id="addon-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Örn: Lüks Kutu Çikolata"
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="addon-price" className="text-sm font-bold text-foreground">Fiyat (₺) *</Label>
                <Input
                  id="addon-price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                  className="mt-1.5 rounded-xl"
                />
              </div>
            </div>

            {/* Açıklama ve Görsel */}
            <div className="space-y-1.5">
              <Label htmlFor="addon-desc" className="text-sm font-bold text-foreground">Açıklama (Opsiyonel)</Label>
              <Input
                id="addon-desc"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="16 Adet Sütlü & Bitter Karışık"
                className="rounded-xl"
              />
            </div>

            <ImageUploadInput
              label="Ekstra Görseli"
              value={form.image}
              onChange={(url) => setForm((f) => ({ ...f, image: url }))}
              aspectRatio="square"
              placeholder="https://... veya bilgisayardan seçin"
            />

            {/* ------------------------------------------------------------- */}
            {/* HEDEF / KAPSAM SEÇİCİ */}
            {/* ------------------------------------------------------------- */}
            <div className="rounded-xl border border-border bg-secondary p-4 space-y-3">
              <Label className="text-sm font-semibold text-foreground">
                Ekstranın Gösterileceği Kapsam / Hedef
              </Label>

              <div className="grid grid-cols-3 gap-2">
                {/* 1. Tüm Sitede */}
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, targetType: "ALL" }))}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    form.targetType === "ALL"
                      ? "border-emerald-600 bg-emerald-50/80 text-emerald-950 ring-2 ring-emerald-500/20"
                      : "border-border bg-white hover:border-border text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <Globe className="h-4 w-4 text-emerald-600" />
                    <span>Tüm Ürünler</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-tight">
                    Sitedeki tüm çiçek ve ürün sayfalarında görünür.
                  </p>
                </button>

                {/* 2. Kategori Ağacı */}
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, targetType: "CATEGORY" }))}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    form.targetType === "CATEGORY"
                      ? "border-blue-600 bg-blue-50/80 text-blue-950 ring-2 ring-blue-500/20"
                      : "border-border bg-white hover:border-border text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <TreeStructure className="h-4 w-4 text-blue-600" />
                    <span>Kategori Ağacı</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-tight">
                    Üst kategori seçilirse tüm alt dallarına otomatik uygulanır.
                  </p>
                </button>

                {/* 3. Özel Ürünler */}
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, targetType: "PRODUCT" }))}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    form.targetType === "PRODUCT"
                      ? "border-purple-600 bg-purple-50/80 text-purple-950 ring-2 ring-purple-500/20"
                      : "border-border bg-white hover:border-border text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <Tag className="h-4 w-4 text-purple-600" />
                    <span>Özel Ürünler</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-tight">
                    Yalnızca seçtiğiniz özel 1 veya birkaç üründe görünür.
                  </p>
                </button>
              </div>

              {/* Kategori Seçim Listesi (Kategori Ağacı Seçildiyse) */}
              {form.targetType === "CATEGORY" && (
                <div className="mt-3 rounded-xl bg-white border border-blue-200 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-blue-900">
                      Kategorileri Seçin ({form.categoryIds.length} seçildi):
                    </span>
                    <span className="text-sm text-blue-600 italic">
                      * Üst kategoriyi seçtiğinizde altındaki tüm ürünlerde geçerli olur.
                    </span>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                    {categoryTree.map(({ cat, depth, path }) => {
                      const isSelected = form.categoryIds.includes(cat.id);
                      return (
                        <label
                          key={cat.id}
                          style={{ paddingLeft: `${depth * 16 + 8}px` }}
                          className={`flex items-center gap-2 py-1.5 pr-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-blue-50 text-blue-900 font-bold"
                              : "hover:bg-secondary text-foreground"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleCategorySelection(cat.id)}
                            className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                          />
                          <span>{cat.name}</span>
                          {depth > 0 && (
                            <span className="text-sm text-muted-foreground">({path})</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Özel Ürün Seçim Listesi (Özel Ürünler Seçildiyse) */}
              {form.targetType === "PRODUCT" && (
                <div className="mt-3 rounded-xl bg-white border border-purple-200 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-purple-900">
                      Ürünleri Seçin ({form.productIds.length} seçildi):
                    </span>
                  </div>

                  {/* Ürün Arama */}
                  <div className="relative">
                    <MagnifyingGlass className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Ürün ara..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="pl-8 h-8 text-sm rounded-lg"
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                    {filteredProducts.map((prod) => {
                      const isSelected = form.productIds.includes(prod.id);
                      return (
                        <label
                          key={prod.id}
                          className={`flex items-center gap-2 py-1.5 px-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-purple-50 text-purple-900 font-bold"
                              : "hover:bg-secondary text-foreground"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleProductSelection(prod.id)}
                            className="rounded text-purple-600 focus:ring-purple-500 h-4 w-4"
                          />
                          <span className="truncate">{prod.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Aktif / Pasif */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
              <div>
                <div className="text-sm font-bold text-foreground">Ekstra Durumu</div>
                <div className="text-sm text-muted-foreground">Aktif ekstralar mağazada müşterilere sunulur.</div>
              </div>
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) => setForm((f) => ({ ...f, isActive: checked }))}
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
            >
              {isSubmitting ? "Kaydediliyor..." : form.id ? "Güncellemeleri Kaydet" : "Ekstra Ürünü Oluştur"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
