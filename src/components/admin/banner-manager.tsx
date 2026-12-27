"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash, Plus, ImageSquare, Sparkle, Eye, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { createBanner, deleteBanner, updateBanner } from "@/lib/actions/settings";
import { EditBannerModal } from "@/components/admin/edit-banner-modal";
import { ImageUploadInput } from "@/components/admin/image-upload-input";

interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  desktopImage: string;
  mobileImage: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
  location: string;
  order: number;
  isActive: boolean;
}

export function BannerManager({ initialBanners }: { initialBanners: BannerItem[] }) {
  const [activeTab, setActiveTab] = useState<"TOP" | "BOTTOM">("TOP");
  const [loading, setLoading] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Form states
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [desktopImage, setDesktopImage] = useState("");
  const [buttonText, setButtonText] = useState("Koleksiyonu Keşfet");
  const [buttonUrl, setButtonUrl] = useState("/kategori/tum-cicekler");
  const [location, setLocation] = useState<string>("TOP");
  const [order, setOrder] = useState(1);

  const topBanners = initialBanners.filter((b) => b.location === "TOP" || (!b.location && b.order <= 2));
  const bottomBanners = initialBanners.filter((b) => b.location === "BOTTOM" || (!b.location && b.order > 2));

  const currentList = (activeTab === "TOP" ? topBanners : bottomBanners).filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return (
      b.title.toLowerCase().includes(q) ||
      (b.subtitle || "").toLowerCase().includes(q) ||
      (b.buttonText || "").toLowerCase().includes(q) ||
      (b.buttonUrl || "").toLowerCase().includes(q)
    );
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !desktopImage) return;

    setLoading(true);
    try {
      await createBanner({
        title,
        subtitle: subtitle || undefined,
        desktopImage,
        buttonText: buttonText || undefined,
        buttonUrl: buttonUrl || undefined,
        location,
        order: Number(order) || 1,
        isActive: true,
      });
      setTitle("");
      setSubtitle("");
      setDesktopImage("");
      setIsAddOpen(false);
      window.location.reload();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    await updateBanner(id, { isActive: !current });
    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu banner afişini silmek istediğinize emin misiniz?")) return;
    await deleteBanner(id);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Üst Sekmeler */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("TOP");
              setLocation("TOP");
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "TOP"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ImageSquare className="h-4 w-4 text-emerald-400" weight="bold" />
            <span>Üst Kampanya Bannerları (2'li Büyük Afiş)</span>
            <span className="ml-1 text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-black">
              {topBanners.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("BOTTOM");
              setLocation("BOTTOM");
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "BOTTOM"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Sparkle className="h-4 w-4 text-indigo-400" weight="bold" />
            <span>Alt Kampanya Bannerları (3'lü Fırsat Afişi)</span>
            <span className="ml-1 text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-black">
              {bottomBanners.length}
            </span>
          </button>
        </div>

        <Button
          type="button"
          onClick={() => {
            setLocation(activeTab);
            setIsAddOpen(!isAddOpen);
          }}
          className="gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{activeTab === "TOP" ? "Yeni Üst Banner Ekle" : "Yeni Alt Banner Ekle"}</span>
        </Button>
      </div>

      {/* Arama Barı */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Banner başlığı, alt başlık veya link ile ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-2xl">
          {currentList.length} / {activeTab === "TOP" ? topBanners.length : bottomBanners.length} Banner
        </span>
      </div>

      {/* Banner Ekleme Formu */}
      {isAddOpen && (
        <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-4 w-4 text-emerald-700" />
              <span>
                {location === "TOP"
                  ? "Yeni Üst Kampanya Bannerı (2'li Vitrin)"
                  : "Yeni Alt Kampanya Bannerı (3'lü Vitrin)"}
              </span>
            </h3>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Konum: {location === "TOP" ? "Üst 2'li Banner" : "Alt 3'lü Banner"}
            </span>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Banner Başlığı *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Örn: Bahar İndirimi Başladı"
                  className="rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Alt Başlık / Rozet Yazısı</Label>
                <Input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Örn: Aynı Gün Teslimat veya %20 İndirim"
                  className="rounded-xl text-xs"
                />
              </div>
            </div>

            <ImageUploadInput
              label="Banner Görseli"
              value={desktopImage}
              onChange={setDesktopImage}
              required
              placeholder="/images/placeholder.svg veya bilgisayardan görsel seçin"
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Buton Metni</Label>
                <Input
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="Koleksiyonu Keşfet"
                  className="rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Yönlendirme Linki</Label>
                <Input
                  value={buttonUrl}
                  onChange={(e) => setButtonUrl(e.target.value)}
                  placeholder="/kategori/tum-cicekler"
                  className="rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Banner Konumu</Label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="TOP">Üst Banner Alanı (2'li Büyük Afiş)</option>
                  <option value="BOTTOM">Alt Banner Alanı (3'lü Fırsat Afişi)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Sıralama</Label>
                <Input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
                className="rounded-xl text-xs"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5"
              >
                {loading ? "Ekleniyor..." : "Bannerı Kaydet"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Banner Listesi */}
      <div className="space-y-3">
        {currentList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 space-y-2">
            <p className="text-sm font-semibold">
              Bu alanda henüz kayıtlı banner bulunmuyor.
            </p>
            <p className="text-xs text-muted-foreground">
              Yukarıdaki <strong>&quot;Yeni {activeTab === "TOP" ? "Üst" : "Alt"} Banner Ekle&quot;</strong> butonuna tıklayarak ilk afişinizi ekleyebilirsiniz.
            </p>
          </div>
        ) : (
          currentList.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row items-center gap-4 justify-between shadow-2xs hover:shadow-xs transition-shadow"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative h-20 w-32 shrink-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <Image src={b.desktopImage} alt={b.title} fill unoptimized className="object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        b.isActive ? "bg-emerald-600 ring-2 ring-emerald-100" : "bg-slate-300"
                      }`}
                    />
                    <h4 className="text-sm font-bold text-slate-900">{b.title}</h4>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {b.location === "BOTTOM" ? "Alt 3'lü" : "Üst 2'li"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {b.subtitle || "Açıklama yok"}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                    <span>Link: <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">{b.buttonUrl}</code></span>
                    <span>•</span>
                    <span className="font-bold text-slate-700">Sıra: #{b.order}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleActive(b.id, b.isActive)}
                  className={`rounded-xl text-xs font-semibold cursor-pointer ${
                    b.isActive ? "text-slate-700" : "text-emerald-700 border-emerald-200 bg-emerald-50"
                  }`}
                >
                  {b.isActive ? "Pasife Al" : "Yayına Al"}
                </Button>

                <EditBannerModal banner={b} />

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(b.id)}
                  className="rounded-xl text-rose-600 hover:bg-rose-50 p-2 cursor-pointer"
                  title="Bannerı Sil"
                >
                  <Trash className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
