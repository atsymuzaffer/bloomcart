"use client";

import { useState } from "react";
import { 
  createNavigationItem, 
  updateNavigationOrder, 
  updateNavigationItem,
  toggleNavigationItemActive,
  deleteNavigationItem 
} from "@/lib/actions/navigation-builder";
import { updateSiteSettings } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  CaretUp, 
  CaretDown, 
  Trash, 
  PencilSimple, 
  Flower, 
  FileText, 
  Link as LinkIcon,
  CheckCircle,
  Desktop,
  Columns,
  FloppyDisk,
  BookmarkSimple,
  Tag,
  Sparkle,
  LockKey
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface NavItem {
  id: string;
  label: string;
  href: string;
  menuLocation: string | null;
  order: number;
  isActive?: boolean;
  isMegaMenu?: boolean;
}

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface CMSPageOption {
  id: string;
  title: string;
  slug: string;
}

const PRESET_PAGES = [
  { label: "Tüm Çiçekler", href: "/kategori/tum-cicekler" },
  { label: "İndirimdekiler", href: "/indirimdekiler" },
  { label: "Gönderim Amacı", href: "/kategori/gonderim-amaci" },
  { label: "Sipariş Takibi", href: "/siparis-takip" },
  { label: "Özel Gün Hatırlatıcı", href: "/hatirlatici" },
  { label: "Blog & Bakım Rehberleri", href: "/blog" },
  { label: "İletişim & Destek", href: "/iletisim" },
];

export function NavigationBuilderManager({ 
  initialItems, 
  categories = [],
  cmsPages = [],
  initialFooterTitles = {
    FOOTER_1: "Kategoriler",
    FOOTER_2: "Müşteri Hizmetleri",
    FOOTER_3: "Kurumsal",
  }
}: { 
  initialItems: NavItem[];
  categories?: CategoryOption[];
  cmsPages?: CMSPageOption[];
  initialFooterTitles?: {
    FOOTER_1: string;
    FOOTER_2: string;
    FOOTER_3: string;
  };
}) {
  const [items, setItems] = useState<NavItem[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("HEADER_MAIN");
  const [footerTitles, setFooterTitles] = useState(initialFooterTitles);

  // Sütun Başlığı State
  const [colTitleInput, setColTitleInput] = useState(
    activeTab === "FOOTER_1" ? footerTitles.FOOTER_1 :
    activeTab === "FOOTER_2" ? footerTitles.FOOTER_2 :
    activeTab === "FOOTER_3" ? footerTitles.FOOTER_3 : ""
  );
  const [savingTitle, setSavingTitle] = useState(false);
  const [titleSuccess, setTitleSuccess] = useState<string | null>(null);

  // Tab değiştiğinde input'u güncelle
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === "FOOTER_1") setColTitleInput(footerTitles.FOOTER_1);
    else if (tabId === "FOOTER_2") setColTitleInput(footerTitles.FOOTER_2);
    else if (tabId === "FOOTER_3") setColTitleInput(footerTitles.FOOTER_3);
    else setColTitleInput("");
    setTitleSuccess(null);
  };

  const handleSaveColumnTitle = async () => {
    if (!colTitleInput.trim()) return;
    setSavingTitle(true);
    setTitleSuccess(null);

    const payload: any = {};
    if (activeTab === "FOOTER_1") payload.footerCol1Title = colTitleInput.trim();
    if (activeTab === "FOOTER_2") payload.footerCol2Title = colTitleInput.trim();
    if (activeTab === "FOOTER_3") payload.footerCol3Title = colTitleInput.trim();

    try {
      await updateSiteSettings(payload);
      setFooterTitles((prev) => ({
        ...prev,
        FOOTER_1: payload.footerCol1Title || prev.FOOTER_1,
        FOOTER_2: payload.footerCol2Title || prev.FOOTER_2,
        FOOTER_3: payload.footerCol3Title || prev.FOOTER_3,
      }));
      setTitleSuccess("Sütun başlığı başarıyla kaydedildi!");
    } catch (err) {
      console.error(err);
    } finally {
      setSavingTitle(false);
    }
  };

  // Modal Ekleme State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addType, setAddType] = useState<"category" | "cmspage" | "preset" | "custom">("category");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedCMSPageId, setSelectedCMSPageId] = useState("");
  const [selectedPresetHref, setSelectedPresetHref] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [customHref, setCustomHref] = useState("");

  // Düzenleme (Edit) State
  const [editingItem, setEditingItem] = useState<NavItem | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editHref, setEditHref] = useState("");

  const menuSections = [
    { 
      id: "HEADER_MAIN", 
      label: "Üst Menü (Header)",
      icon: Desktop,
      description: "Sitenin en üstündeki yatay menü barı. Toplam maksimum 11 alan desteklenir (Kategoriler Mega Menü, 9 Özel Link ve İndirimdekiler Butonu)."
    },
    { 
      id: "FOOTER_1", 
      label: `Footer: 1. Kolon (${footerTitles.FOOTER_1})`,
      icon: Columns,
      description: "Sitenin en altındaki (Footer) ilk sütun. Sütun başlığını ve altındaki linkleri yönetebilirsiniz."
    },
    { 
      id: "FOOTER_2", 
      label: `Footer: 2. Kolon (${footerTitles.FOOTER_2})`,
      icon: Columns,
      description: "Sitenin en altındaki ikinci sütun. Sipariş takibi, iletişim, SSS gibi sayfalar listelenir."
    },
    { 
      id: "FOOTER_3", 
      label: `Footer: 3. Kolon (${footerTitles.FOOTER_3})`,
      icon: Columns,
      description: "Sitenin en altındaki üçüncü sütun. Hakkımızda, gizlilik ve mesafeli satış sözleşmeleri listelenir."
    },
  ];

  const currentSection = menuSections.find(s => s.id === activeTab) || menuSections[0];
  const currentItems = items
    .filter(i => (i.menuLocation || "HEADER_MAIN") === activeTab)
    .sort((a, b) => a.order - b.order);

  const isHeader = activeTab === "HEADER_MAIN";
  const maxLimit = isHeader ? 11 : 20;
  const isMaxReached = currentItems.length >= maxLimit;

  const isSystemItem = (item: NavItem) => {
    return isHeader && (
      item.isMegaMenu || 
      item.href === "/kategori/tum-cicekler" || 
      item.id === "system-header-categories" || 
      item.href === "/indirimdekiler" || 
      item.id === "system-header-discounts" ||
      item.label === "Kategoriler" ||
      item.label === "İndirimdekiler"
    );
  };

  const handleToggleActive = async (id: string, newActiveState: boolean) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, isActive: newActiveState } : it))
    );
    await toggleNavigationItemActive(id, newActiveState);
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === currentItems.length - 1) return;

    const newCurrentItems = [...currentItems];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    
    [newCurrentItems[index], newCurrentItems[targetIndex]] = [newCurrentItems[targetIndex], newCurrentItems[index]];

    setLoading(true);
    await updateNavigationOrder(activeTab, newCurrentItems.map(i => i.id));
    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu menü öğesini silmek istediğinize emin misiniz?")) return;
    setLoading(true);
    await deleteNavigationItem(id);
    window.location.reload();
  };

  const handleOpenAddModal = () => {
    if (isMaxReached) {
      alert(`Üst menüye maksimum ${maxLimit} alan eklenebilir.`);
      return;
    }
    setAddType("category");
    setSelectedCategoryId(categories[0]?.id || "");
    setSelectedCMSPageId(cmsPages[0]?.id || "");
    setSelectedPresetHref(PRESET_PAGES[0]?.href || "");
    setCustomLabel("");
    setCustomHref("");
    setAddModalOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalLabel = "";
    let finalHref = "";

    if (addType === "category") {
      const cat = categories.find(c => c.id === selectedCategoryId);
      if (!cat) return;
      finalLabel = cat.name;
      finalHref = `/kategori/${cat.slug}`;
    } else if (addType === "cmspage") {
      const p = cmsPages.find(page => page.id === selectedCMSPageId);
      if (!p) return;
      finalLabel = p.title;
      finalHref = `/sayfa/${p.slug}`;
    } else if (addType === "preset") {
      const p = PRESET_PAGES.find(page => page.href === selectedPresetHref);
      if (!p) return;
      finalLabel = p.label;
      finalHref = p.href;
    } else {
      if (!customLabel || !customHref) return;
      finalLabel = customLabel.trim();
      finalHref = customHref.trim();
    }

    setLoading(true);
    await createNavigationItem({
      label: finalLabel,
      href: finalHref,
      menuLocation: activeTab,
    });
    setAddModalOpen(false);
    window.location.reload();
  };

  const handleOpenEdit = (item: NavItem) => {
    setEditingItem(item);
    setEditLabel(item.label);
    setEditHref(item.href);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editLabel || !editHref) return;

    setLoading(true);
    await updateNavigationItem({
      id: editingItem.id,
      label: editLabel.trim(),
      href: editHref.trim(),
    });
    setEditingItem(null);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* 1. Menü Bölgesi Seçim Kartları */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {menuSections.map((section) => {
          const isActive = activeTab === section.id;
          const count = items.filter(i => (i.menuLocation || "HEADER_MAIN") === section.id).length;
          const Icon = section.icon;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => handleTabChange(section.id)}
              className={`flex flex-col text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                isActive 
                  ? "bg-emerald-50/80 border-emerald-500 shadow-sm ring-1 ring-emerald-500" 
                  : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${isActive ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                  <Icon className="h-4 w-4" weight="bold" />
                </div>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${isActive ? "bg-emerald-200 text-emerald-900" : "bg-slate-100 text-slate-600"}`}>
                  {count} {section.id === "HEADER_MAIN" ? "/ 11 Alan" : "Link"}
                </span>
              </div>
              <h3 className={`font-bold text-xs sm:text-sm ${isActive ? "text-emerald-950" : "text-slate-900"}`}>
                {section.label}
              </h3>
            </button>
          );
        })}
      </div>

      {/* 2. Aktif Menü Yönetim Alanı */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-2xs space-y-6">
        
        {/* Sütun Başlığı Düzenleme Kartı (Footer Sekmeleri İçin) */}
        {activeTab !== "HEADER_MAIN" && (
          <div className="bg-slate-50 rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <PencilSimple className="h-4 w-4 text-emerald-700" weight="bold" />
                <Label className="text-xs font-bold text-slate-900">
                  Sitede Görünen Sütun Başlığı
                </Label>
              </div>
              <p className="text-[11px] text-slate-500">
                Sitenizin alt kısmında bu sütunun üzerinde büyük harflerle görünecek başlığı buradan özelleştirebilirsiniz.
              </p>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Input
                value={colTitleInput}
                onChange={(e) => setColTitleInput(e.target.value)}
                className="w-full sm:w-64 rounded-xl text-xs font-semibold bg-white"
                placeholder="Örn: Kategoriler"
              />
              <Button
                onClick={handleSaveColumnTitle}
                disabled={savingTitle || !colTitleInput.trim()}
                size="sm"
                className="rounded-xl font-bold shrink-0 bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5"
              >
                <FloppyDisk className="h-3.5 w-3.5" weight="bold" />
                {savingTitle ? "Kaydediliyor..." : "Başlığı Kaydet"}
              </Button>
            </div>
          </div>
        )}

        {titleSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" weight="fill" />
            <span>{titleSuccess}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
                {currentSection.label} Bağlantıları
              </h2>
              {isHeader && (
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  isMaxReached ? "bg-amber-100 text-amber-800 border border-amber-300" : "bg-emerald-100 text-emerald-800"
                }`}>
                  {currentItems.length} / 11 Alan Dolu
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 max-w-xl leading-relaxed">
              {currentSection.description}
            </p>
          </div>

          <Button 
            onClick={handleOpenAddModal}
            disabled={isMaxReached}
            className={`rounded-xl font-bold text-xs gap-2 shrink-0 h-10 px-4 shadow-sm cursor-pointer ${
              isMaxReached ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-emerald-700 hover:bg-emerald-800 text-white"
            }`}
          >
            <Plus className="h-4 w-4" weight="bold" />
            {isMaxReached ? "Maksimum 11 Alan Dolu" : "+ Menüye Link Ekle"}
          </Button>
        </div>

        {/* Link Listesi */}
        <div className="space-y-2.5">
          {currentItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-muted-foreground">
              <p className="text-xs font-semibold">Bu menüde henüz eklenmiş bağlantı bulunmuyor.</p>
              <p className="text-[11px] mt-1">Yukarıdaki &quot;+ Menüye Link Ekle&quot; butonuna basarak bağlantı ekleyebilirsiniz.</p>
            </div>
          ) : (
            currentItems.map((item, index) => {
              const isSys = isSystemItem(item);

              return (
                <div 
                  key={item.id}
                  className={`flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border transition-all gap-3 ${
                    isSys 
                      ? "bg-slate-50/90 border-slate-200/90 hover:border-emerald-300" 
                      : "bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="h-6 w-6 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center text-xs font-bold shrink-0">
                      {index + 1}
                    </span>
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {item.label}
                        </p>
                        {isSys && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                            <LockKey className="h-3 w-3 text-emerald-700" weight="bold" />
                            Sistem Temel Öğesi (Silinemez)
                          </span>
                        )}
                        {!item.isActive && (
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded-md">
                            Pasif (Gizli)
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                        {item.href}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {/* Aktif / Pasif Toggle Switch */}
                    <div className="flex items-center gap-2 border-r border-slate-200 pr-3">
                      <Label htmlFor={`switch-${item.id}`} className="text-[11px] font-semibold text-slate-600 cursor-pointer hidden sm:inline">
                        {item.isActive ? "Aktif" : "Pasif"}
                      </Label>
                      <Switch
                        id={`switch-${item.id}`}
                        checked={item.isActive ?? true}
                        onCheckedChange={(checked) => handleToggleActive(item.id, checked)}
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Sıralama Butonları */}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loading || index === 0}
                        onClick={() => handleMove(index, "up")}
                        className="h-8 w-8 p-0 rounded-lg text-slate-600 hover:text-slate-900 cursor-pointer"
                        title="Yukarı Taşı"
                      >
                        <CaretUp className="h-3.5 w-3.5" weight="bold" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loading || index === currentItems.length - 1}
                        onClick={() => handleMove(index, "down")}
                        className="h-8 w-8 p-0 rounded-lg text-slate-600 hover:text-slate-900 cursor-pointer"
                        title="Aşağı Taşı"
                      >
                        <CaretDown className="h-3.5 w-3.5" weight="bold" />
                      </Button>

                      {/* Düzenle */}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loading}
                        onClick={() => handleOpenEdit(item)}
                        className="h-8 w-8 p-0 rounded-lg text-slate-600 hover:text-emerald-700 hover:border-emerald-200 cursor-pointer"
                        title="Düzenle"
                      >
                        <PencilSimple className="h-3.5 w-3.5" />
                      </Button>

                      {/* Sil Butonu (Sistem Öğelerinde Engelli) */}
                      {!isSys ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={loading}
                          onClick={() => handleDelete(item.id)}
                          className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                          title="Sil"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>
                      ) : (
                        <div className="h-8 w-8 flex items-center justify-center text-slate-300" title="Sistem öğesi silinemez">
                          <LockKey className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Yeni Menü Öğesi Ekleme Modalı */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              Yeni Menü Bağlantısı Ekle ({currentItems.length + 1} / {maxLimit})
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
            {/* Ekleme Türü */}
            <div>
              <Label className="text-xs font-bold text-slate-700">Bağlantı Türü</Label>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => setAddType("category")}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    addType === "category" ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-slate-200 text-slate-600"
                  }`}
                >
                  <Flower className="h-4 w-4 text-emerald-600" />
                  <span>Kategori</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddType("preset")}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    addType === "preset" ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-slate-200 text-slate-600"
                  }`}
                >
                  <BookmarkSimple className="h-4 w-4 text-emerald-600" />
                  <span>Özel Sayfalar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddType("cmspage")}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    addType === "cmspage" ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-slate-200 text-slate-600"
                  }`}
                >
                  <FileText className="h-4 w-4 text-emerald-600" />
                  <span>CMS Sayfası</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddType("custom")}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    addType === "custom" ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-slate-200 text-slate-600"
                  }`}
                >
                  <LinkIcon className="h-4 w-4 text-emerald-600" />
                  <span>Özel Link</span>
                </button>
              </div>
            </div>

            {/* Tür Spesifik Seçimler */}
            {addType === "category" && (
              <div>
                <Label className="text-xs font-bold text-slate-700">Kategori Seçin</Label>
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full h-10 px-3 mt-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {addType === "preset" && (
              <div>
                <Label className="text-xs font-bold text-slate-700">Hazır Sayfa Seçin</Label>
                <select
                  value={selectedPresetHref}
                  onChange={(e) => setSelectedPresetHref(e.target.value)}
                  className="w-full h-10 px-3 mt-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                  required
                >
                  {PRESET_PAGES.map((p) => (
                    <option key={p.href} value={p.href}>
                      {p.label} ({p.href})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {addType === "cmspage" && (
              <div>
                <Label className="text-xs font-bold text-slate-700">CMS İçerik Sayfası Seçin</Label>
                <select
                  value={selectedCMSPageId}
                  onChange={(e) => setSelectedCMSPageId(e.target.value)}
                  className="w-full h-10 px-3 mt-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                  required
                >
                  {cmsPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (/sayfa/{p.slug})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {addType === "custom" && (
              <div className="space-y-3">
                <div>
                  <Label className="text-xs font-bold text-slate-700">Görünecek Başlık (Metin)</Label>
                  <Input
                    placeholder="Örn: Kampanyalar"
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                    className="mt-1 text-xs rounded-xl"
                    required
                  />
                </div>
                <div>
                  <Label className="text-xs font-bold text-slate-700">Hedef URL (Link)</Label>
                  <Input
                    placeholder="Örn: /kampanya/yeni"
                    value={customHref}
                    onChange={(e) => setCustomHref(e.target.value)}
                    className="mt-1 text-xs rounded-xl font-mono"
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setAddModalOpen(false)}
                className="text-xs font-bold"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl"
              >
                {loading ? "Ekleniyor..." : "Menüye Ekle"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* 4. Düzenleme Modalı */}
      <Dialog open={Boolean(editingItem)} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent className="max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Menü Bağlantısını Düzenle</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-bold text-slate-700">Görünecek Başlık (Metin)</Label>
              <Input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="mt-1 text-xs rounded-xl"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-bold text-slate-700">Hedef URL (Link)</Label>
              <Input
                value={editHref}
                onChange={(e) => setEditHref(e.target.value)}
                className="mt-1 text-xs rounded-xl font-mono"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditingItem(null)}
                className="text-xs font-bold"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl"
              >
                {loading ? "Kaydediliyor..." : "Güncelle"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
