"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Plus, PencilSimple, Trash, Globe, ArrowSquareOut, FolderSimple, Flower, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { upsertCategory, deleteCategory } from "@/lib/actions/admin/categories";
import { ImageUploadInput } from "@/components/admin/image-upload-input";

interface CategoryData {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  order: number;
  image?: string | null;
  bannerImage?: string | null;
  mobileBannerImage?: string | null;
  showOnHomepage?: boolean;
  homepageOrder?: number;
  homepageSize?: "LARGE" | "MEDIUM" | "SMALL";
  showInMainNav?: boolean;
  productCount: number;
}

const emptyForm = {
  id: undefined as string | undefined,
  name: "",
  slug: "",
  parentId: "",
  order: 0,
  image: "",
  bannerImage: "",
  mobileBannerImage: "",
  showOnHomepage: false,
  homepageOrder: 0,
  homepageSize: "MEDIUM" as "LARGE" | "MEDIUM" | "SMALL",
  showInMainNav: false,
};

import { MediaPickerModal } from "@/components/admin/media-picker-modal";

export function CategoryManager({ categories }: { categories: CategoryData[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [activeMediaTarget, setActiveMediaTarget] = useState<"image" | "bannerImage" | "mobileBannerImage" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredCategories = categories.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (category: CategoryData) => {
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      parentId: category.parentId ?? "",
      order: category.order,
      image: category.image ?? "",
      bannerImage: category.bannerImage ?? "",
      mobileBannerImage: category.mobileBannerImage ?? "",
      showOnHomepage: category.showOnHomepage ?? false,
      homepageOrder: category.homepageOrder ?? 0,
      homepageSize: category.homepageSize ?? "MEDIUM",
      showInMainNav: category.showInMainNav ?? false,
    });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await upsertCategory({
      id: form.id,
      name: form.name,
      slug: form.slug,
      parentId: form.parentId || undefined,
      order: form.order,
      image: form.image,
      bannerImage: form.bannerImage,
      mobileBannerImage: form.mobileBannerImage,
      showOnHomepage: form.showOnHomepage,
      homepageOrder: form.homepageOrder,
      homepageSize: form.homepageSize,
      showInMainNav: form.showInMainNav,
    });
    setIsSubmitting(false);
    if (!result.success) {
      alert((result as any).error ?? "Hata oluştu");
      return;
    }
    setOpen(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) return;
    const result = await deleteCategory(id);
    if (!result.success) alert(result.error);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Arama Barı & Buton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kategori adı veya slug ile ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-2xl">
            {filteredCategories.length} / {categories.length} Kategori
          </span>
          <Button
            onClick={openCreate}
            className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2 h-10 px-5 shadow-sm"
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Kategori Ekle</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-slate-800 text-xs py-3.5 pl-4">Kategori</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Slug</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Üst Kategori</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Ürün Sayısı</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Ana Sayfa</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCategories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-500 text-xs">
                  Aramanıza uygun kategori bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredCategories.map((category) => {
                const thumb = category.image || category.bannerImage;
                const parent = categories.find((c) => c.id === category.parentId);

                return (
                  <TableRow key={category.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                    {/* Görsel ve Kategori Adı */}
                    <TableCell className="py-3 pl-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {thumb ? (
                            <Image src={thumb} alt={category.name} fill unoptimized className="object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-slate-400 bg-slate-50">
                              <FolderSimple className="h-5 w-5 text-slate-400" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openEdit(category)}
                            className="font-bold text-xs text-slate-900 hover:text-emerald-700 transition-colors block text-left cursor-pointer truncate max-w-[220px]"
                          >
                            {category.name}
                          </button>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Sıra: #{category.order}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Slug */}
                    <TableCell className="text-xs text-slate-600 font-mono">
                      <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                        /{category.slug}
                      </span>
                    </TableCell>

                    {/* Üst Kategori */}
                    <TableCell className="text-xs text-slate-700 font-medium">
                      {parent ? (
                        <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg text-[11px] font-semibold">
                          {parent.name}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs font-semibold">Ana Kategori</span>
                      )}
                    </TableCell>

                    {/* Ürün Sayısı */}
                    <TableCell>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {category.productCount} Ürün
                      </span>
                    </TableCell>

                    {/* Ana Sayfa Vitrini */}
                    <TableCell>
                      {category.showOnHomepage ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                          <Globe className="h-3 w-3" />
                          <span>#{category.homepageOrder} Gösteriliyor</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-semibold">—</span>
                      )}
                    </TableCell>

                    {/* İşlemler (Standart Kalem / Sil / Mağazada Gör) */}
                    <TableCell className="py-3 pr-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Mağazada Gör */}
                        <Link
                          href={`/kategori/${category.slug}`}
                          target="_blank"
                          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title="Mağazada Gör"
                        >
                          <ArrowSquareOut className="h-4 w-4" />
                        </Link>

                        {/* Düzenle (Kalem) */}
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Kategoriyi Düzenle"
                        >
                          <PencilSimple className="h-4 w-4" />
                        </button>

                        {/* Sil */}
                        <button
                          type="button"
                          onClick={() => handleDelete(category.id)}
                          className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Kategoriyi Sil"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-slate-900">
              {form.id ? "Kategoriyi Düzenle" : "Yeni Kategori Ekle"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 mt-2">
            {/* 1. Temel Bilgiler */}
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-4 w-full min-w-0 max-w-full">
              <div className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2">
                1. Temel Kategori Bilgileri
              </div>

              <div className="grid sm:grid-cols-2 gap-4 w-full min-w-0">
                <div className="space-y-1.5 w-full min-w-0">
                  <Label htmlFor="cat-name" className="text-xs font-bold text-slate-800">Kategori Adı *</Label>
                  <input
                    id="cat-name"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full min-w-0 rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                    placeholder="Örn: Doğum Günü Çiçekleri"
                  />
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <Label htmlFor="cat-slug" className="text-xs font-bold text-slate-800">URL Slug *</Label>
                  <input
                    id="cat-slug"
                    required
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    className="w-full min-w-0 rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 font-mono shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                    placeholder="dogum-gunu-cicekleri"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 w-full min-w-0">
                <div className="space-y-1.5 w-full min-w-0">
                  <Label htmlFor="cat-parent" className="text-xs font-bold text-slate-800">Üst Kategori</Label>
                  <select
                    id="cat-parent"
                    value={form.parentId}
                    onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value }))}
                    className="w-full min-w-0 rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  >
                    <option value="">Yok (Ana Kategori)</option>
                    {categories
                      .filter((c) => c.id !== form.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <Label htmlFor="cat-order" className="text-xs font-bold text-slate-800">Menü Sıralaması</Label>
                  <input
                    id="cat-order"
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
                    className="w-full min-w-0 rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* 2. Görsel Alanları */}
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-4 w-full min-w-0 max-w-full">
              <div className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2">
                2. Kategori Görselleri
              </div>

              <ImageUploadInput
                label="Carousel & Hikaye Küçük Görseli (Yuvarlak & İkon)"
                value={form.image}
                onChange={(url) => setForm((f) => ({ ...f, image: url }))}
                aspectRatio="square"
                placeholder="https://... veya dosya yükleyin"
              />

              <ImageUploadInput
                label="Hero / Kategori Banner Görseli (Masaüstü)"
                value={form.bannerImage}
                onChange={(url) => setForm((f) => ({ ...f, bannerImage: url }))}
                aspectRatio="wide"
                placeholder="https://... veya dosya yükleyin"
              />

              <ImageUploadInput
                label="Hero / Kategori Banner Görseli (Mobil)"
                value={form.mobileBannerImage}
                onChange={(url) => setForm((f) => ({ ...f, mobileBannerImage: url }))}
                aspectRatio="wide"
                placeholder="https://... veya dosya yükleyin"
              />
            </div>

            {/* 3. Gösterim Ayarları */}
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5 w-full min-w-0 max-w-full">
              <div className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2">
                3. Menü ve Ana Sayfa Gösterim Ayarları
              </div>

              <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl bg-white border border-slate-200 w-full min-w-0">
                <input
                  type="checkbox"
                  checked={form.showInMainNav}
                  onChange={(e) => setForm((f) => ({ ...f, showInMainNav: e.target.checked }))}
                  className="h-4 w-4 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0"
                />
                <span className="text-xs font-bold text-slate-800 truncate">
                  Üst Header Menüde Sekme Olarak Göster
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl bg-white border border-slate-200 w-full min-w-0">
                <input
                  type="checkbox"
                  checked={form.showOnHomepage}
                  onChange={(e) => setForm((f) => ({ ...f, showOnHomepage: e.target.checked }))}
                  className="h-4 w-4 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0"
                />
                <span className="text-xs font-bold text-slate-800 truncate">
                  Ana Sayfada &quot;Öne Çıkan Kategori Kartı&quot; Olarak Göster
                </span>
              </label>

              {form.showOnHomepage && (
                <div className="grid sm:grid-cols-2 gap-4 p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 w-full min-w-0">
                  <div className="space-y-1.5 w-full min-w-0">
                    <Label htmlFor="cat-hp-order" className="text-xs font-bold text-emerald-950">Ana Sayfa Sırası</Label>
                    <input
                      id="cat-hp-order"
                      type="number"
                      min={0}
                      value={form.homepageOrder}
                      onChange={(e) => setForm((f) => ({ ...f, homepageOrder: Number(e.target.value) }))}
                      className="w-full min-w-0 rounded-xl border border-emerald-300 bg-white p-2 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5 w-full min-w-0">
                    <Label htmlFor="cat-hp-size" className="text-xs font-bold text-emerald-950">Kart Boyutu</Label>
                    <select
                      id="cat-hp-size"
                      value={form.homepageSize}
                      onChange={(e) => setForm((f) => ({ ...f, homepageSize: e.target.value as any }))}
                      className="w-full min-w-0 rounded-xl border border-emerald-300 bg-white p-2 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="LARGE">Büyük (2 Kolon Genişliğinde)</option>
                      <option value="MEDIUM">Orta (Standart 3 Kolon)</option>
                      <option value="SMALL">Küçük (3 Kolon Kompakt)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Butonlar */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="rounded-xl text-xs px-4"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 shadow-xs"
              >
                {isSubmitting ? "Kaydediliyor..." : form.id ? "Değişiklikleri Kaydet" : "Kategoriyi Oluştur"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <MediaPickerModal 
        open={mediaPickerOpen} 
        onOpenChange={setMediaPickerOpen} 
        onSelect={(url) => {
          if (activeMediaTarget) {
            setForm((f) => ({ ...f, [activeMediaTarget]: url }));
          }
        }} 
      />
    </div>
  );
}
