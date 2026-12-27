"use client";

import { useState } from "react";
import Link from "next/link";
import {
  updateHomeSectionOrder,
  toggleHomeSectionActive,
  deleteHomeSection,
  createHomeSection,
  seedDefaultHomeSections,
} from "@/lib/actions/home-builder";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  CaretUp,
  CaretDown,
  Trash,
  ArrowsClockwise,
  ArrowSquareOut,
  Sparkle,
  ImageSquare,
  Heart,
  FolderSimple,
  Flower,
  ShieldCheck,
  Star,
  DeviceMobile,
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Section {
  id: string;
  type: string;
  title: string | null;
  order: number;
  isActive: boolean;
  settings: any;
}

interface HomepageCategory {
  id: string;
  name: string;
  slug: string;
  homepageOrder: number;
  image: string | null;
}

const SECTION_CONFIG: Record<string, { label: string; description: string; icon: any; color: string }> = {
  CATEGORY_STORIES: {
    label: "Kategori Hikayeleri (Stories)",
    description: "Ana sayfa en üstündeki Instagram tarzı yuvarlak kategori hikaye çemberleri.",
    icon: DeviceMobile,
    color: "bg-purple-100 text-purple-700",
  },
  CAMPAIGN_BANNERS: {
    label: "Üst Kampanya Bannerları",
    description: "Hikayelerin hemen altındaki 2'li büyük görsel ve kampanya afişleri.",
    icon: ImageSquare,
    color: "bg-blue-100 text-blue-700",
  },
  FAVORITES: {
    label: "Favorilerim Vitrini",
    description: "Müşterinin favorilerine eklediği çiçeklerin hızlı erişim yatay şeridi.",
    icon: Heart,
    color: "bg-rose-100 text-rose-700",
  },
  CATEGORY_PROMOS: {
    label: "Öne Çıkan Kategori Kartları",
    description: "Kategoriler menüsünde 'Ana Sayfada Göster' işaretli kategorilerin büyük görsel kartları.",
    icon: FolderSimple,
    color: "bg-emerald-100 text-emerald-700",
  },
  CAMPAIGN_BANNERS_2: {
    label: "Alt Kampanya Bannerları",
    description: "Kategori kartlarının altındaki ikinci grup kampanya ve fırsat bannerları.",
    icon: Sparkle,
    color: "bg-indigo-100 text-indigo-700",
  },
  PRODUCT_SHELF: {
    label: "Seçili Ürünler Vitrini",
    description: "Öne çıkan ve vitrinde gösterilmek üzere seçilen ürünlerin listelendiği vitrin.",
    icon: Flower,
    color: "bg-amber-100 text-amber-700",
  },
  TRUST_BAR: {
    label: "Neden Biz? / Güven Rozetleri",
    description: "Aynı gün teslimat, taze çiçek garantisi ve güvenli ödeme avantaj kutucukları.",
    icon: ShieldCheck,
    color: "bg-teal-100 text-teal-700",
  },
  REVIEWS: {
    label: "Müşteri Değerlendirmeleri & Sosyal Kanıt",
    description: "Gerçek müşteri yorumları, puanlar ve memnuniyet istatistikleri.",
    icon: Star,
    color: "bg-yellow-100 text-yellow-700",
  },
};

export function HomeBuilderManager({
  initialSections,
  homepageCategories = [],
}: {
  initialSections: Section[];
  homepageCategories?: HomepageCategory[];
}) {
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [loading, setLoading] = useState(false);
  const [newType, setNewType] = useState("PRODUCT_SHELF");
  const [newTitle, setNewTitle] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleMove = async (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === sections.length - 1) return;

    const newSections = [...sections];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    // Swap
    [newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]];
    setSections(newSections);

    setLoading(true);
    await updateHomeSectionOrder(newSections.map((s) => s.id));
    setLoading(false);
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    setSections(sections.map((s) => (s.id === id ? { ...s, isActive: !currentStatus } : s)));
    await toggleHomeSectionActive(id, !currentStatus);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu ana sayfa bölümünü kaldırmak istediğinize emin misiniz?")) return;
    setSections(sections.filter((s) => s.id !== id));
    await deleteHomeSection(id);
  };

  const handleResetDefaults = async () => {
    if (!confirm("Tüm ana sayfa blokları varsayılan orijinal düzene ve sıraya sıfırlansın mı?")) return;
    setLoading(true);
    await seedDefaultHomeSections();
    window.location.reload();
  };

  const handleAdd = async () => {
    setLoading(true);
    await createHomeSection({ type: newType, title: newTitle });
    setIsDialogOpen(false);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Üst Eylem Çubuğu */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="text-sm font-bold text-slate-900">
            Ana Sayfa Blok Sıralaması ({sections.length} Blok)
          </div>
          <div className="text-xs text-slate-500">
            Yukarı/aşağı oklarla blokların yerini değiştirebilir veya anahtarla gizleyip açabilirsiniz.
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            disabled={loading}
            className="gap-1.5 text-xs text-slate-700 hover:text-slate-900 rounded-xl cursor-pointer"
          >
            <ArrowsClockwise className="h-4 w-4" />
            <span>Varsayılan Düzeni Geri Yükle</span>
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl cursor-pointer">
                <Plus className="h-4 w-4" />
                <span>Yeni Bölüm Ekle</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl max-w-md">
              <DialogHeader>
                <DialogTitle>Ana Sayfaya Yeni Bölüm Ekle</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Bölüm Tipi</label>
                  <select
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                  >
                    <option value="CATEGORY_STORIES">📱 Kategori Hikayeleri (Stories Carousel)</option>
                    <option value="CAMPAIGN_BANNERS">🖼️ Üst Kampanya Bannerları (2'li Afiş)</option>
                    <option value="FAVORITES">❤️ Favorilerim Vitrini</option>
                    <option value="CATEGORY_PROMOS">🗂️ Öne Çıkan Kategori Kartları & Bannerları</option>
                    <option value="CAMPAIGN_BANNERS_2">🎨 Alt Kampanya Bannerları</option>
                    <option value="PRODUCT_SHELF">🌸 Seçili Ürünler Vitrini</option>
                    <option value="TRUST_BAR">🛡️ Güven Rozetleri (Neden Biz?)</option>
                    <option value="REVIEWS">⭐ Müşteri Değerlendirmeleri</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Vitrin Başlığı (Opsiyonel)</label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Örn: En Çok Tercih Edilen Çiçekler"
                  />
                </div>

                <Button
                  onClick={handleAdd}
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs py-2.5 cursor-pointer"
                >
                  Bölümü Ekle
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Bölüm Kartları Listesi */}
      <div className="space-y-3">
        {sections.map((section, index) => {
          const config = SECTION_CONFIG[section.type] || {
            label: section.type,
            description: "Özel ana sayfa bileşeni",
            icon: Flower,
            color: "bg-slate-100 text-slate-700",
          };
          const Icon = config.icon;
          const isCategoryPromo = section.type === "CATEGORY_PROMOS";

          return (
            <div
              key={section.id}
              className={`rounded-2xl border transition-all ${
                section.isActive
                  ? "bg-white border-slate-200 shadow-xs"
                  : "bg-slate-50 border-slate-200 opacity-60"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4">
                {/* Sıra & İkon & Başlık */}
                <div className="flex items-center gap-3">
                  {/* Yukarı / Aşağı Sıralama Butonları */}
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0 || loading}
                      onClick={() => handleMove(index, "up")}
                      className="p-1 hover:bg-slate-100 rounded-lg disabled:opacity-20 text-slate-600 transition-colors cursor-pointer"
                      title="Yukarı Taşı"
                    >
                      <CaretUp className="h-4 w-4" weight="bold" />
                    </button>
                    <button
                      type="button"
                      disabled={index === sections.length - 1 || loading}
                      onClick={() => handleMove(index, "down")}
                      className="p-1 hover:bg-slate-100 rounded-lg disabled:opacity-20 text-slate-600 transition-colors cursor-pointer"
                      title="Aşağı Taşı"
                    >
                      <CaretDown className="h-4 w-4" weight="bold" />
                    </button>
                  </div>

                  {/* Sıra Numarası */}
                  <div className="h-7 w-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-black flex items-center justify-center shrink-0">
                    #{index + 1}
                  </div>

                  {/* Blok İkonu */}
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${config.color}`}>
                    <Icon className="h-5 w-5" weight="bold" />
                  </div>

                  {/* Detay Bilgisi */}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900">{config.label}</h3>
                      {section.title && (
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          {section.title}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{config.description}</p>
                  </div>
                </div>

                {/* Sağ Kontroller */}
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                      {section.isActive ? "Aktif (Görünür)" : "Pasif (Gizli)"}
                    </span>
                    <Switch
                      checked={section.isActive}
                      onCheckedChange={() => handleToggleActive(section.id, section.isActive)}
                      disabled={loading}
                    />
                  </div>

                  <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl h-8 w-8 cursor-pointer"
                      onClick={() => handleDelete(section.id)}
                      disabled={loading}
                      title="Bölümü Kaldır"
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Kategori Promos Bloğu için Canlı Entegrasyon Kutusu */}
              {isCategoryPromo && (
                <div className="bg-slate-50/80 border-t border-slate-200 p-4 rounded-b-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <FolderSimple className="h-4 w-4 text-emerald-700" />
                      <span>Bu Blokta Görüntülenen Ana Sayfa Kategorileri ({homepageCategories.length})</span>
                    </div>

                    <Link
                      href="/admin/kategoriler"
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline"
                    >
                      <span>Kategorileri Yönet & Sırala</span>
                      <ArrowSquareOut className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {homepageCategories.length === 0 ? (
                    <div className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                      ⚠️ Henüz ana sayfada gösterilmek üzere işaretlenmiş kategori bulunmuyor.{" "}
                      <Link href="/admin/kategoriler" className="font-bold underline">
                        Kategoriler sayfasına gidip
                      </Link>{" "}
                      istediğiniz kategorilerin &quot;Ana Sayfada Göster&quot; anahtarını açabilirsiniz.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {homepageCategories.map((cat, catIdx) => (
                        <div
                          key={cat.id}
                          className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-medium text-slate-800 shadow-2xs"
                        >
                          <span className="text-[10px] font-bold text-slate-600">#{catIdx + 1}</span>
                          <span>{cat.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
