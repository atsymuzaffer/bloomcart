"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createPage, updatePage, deletePage } from "@/lib/actions/settings";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Plus,
  PencilSimple,
  Trash,
  ArrowSquareOut,
  FileText,
  MagnifyingGlass,
  CheckCircle,
  Eye,
  Globe,
  Sparkle
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/format";

interface CMSPageItem {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaTitle: string | null;
  metaDescription: string | null;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function CMSPageManager({ initialPages = [] }: { initialPages: CMSPageItem[] }) {
  const router = useRouter();
  const [pages, setPages] = useState<CMSPageItem[]>(initialPages);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Modal State: Yeni Sayfa Ekle
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newMetaTitle, setNewMetaTitle] = useState("");
  const [newMetaDesc, setNewMetaDesc] = useState("");
  const [newIsPublished, setNewIsPublished] = useState(true);

  // Modal State: Düzenle
  const [editingPage, setEditingPage] = useState<CMSPageItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editMetaTitle, setEditMetaTitle] = useState("");
  const [editMetaDesc, setEditMetaDesc] = useState("");
  const [editIsPublished, setEditIsPublished] = useState(true);

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleTitleChangeForNew = (val: string) => {
    setNewTitle(val);
    if (!newSlug || newSlug === slugify(newTitle)) {
      setNewSlug(slugify(val));
    }
  };

  const handleOpenCreateModal = () => {
    setNewTitle("");
    setNewSlug("");
    setNewContent(`<h2>Başlık</h2>\n<p>Sayfanızın açıklama metnini buraya ekleyin.</p>`);
    setNewMetaTitle("");
    setNewMetaDesc("");
    setNewIsPublished(true);
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newSlug || !newContent) return;

    setLoading(true);
    try {
      const res = await createPage({
        title: newTitle.trim(),
        slug: slugify(newSlug),
        content: newContent,
        metaTitle: newMetaTitle.trim() || undefined,
        metaDescription: newMetaDesc.trim() || undefined,
        isPublished: newIsPublished,
      });

      if (res.success) {
        setCreateModalOpen(false);
        router.refresh();
        window.location.reload();
      } else {
        alert("Sayfa oluşturulurken bir hata oluştu.");
      }
    } catch (err) {
      console.error(err);
      alert("Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditModal = (page: CMSPageItem) => {
    setEditingPage(page);
    setEditTitle(page.title);
    setEditSlug(page.slug);
    setEditContent(page.content);
    setEditMetaTitle(page.metaTitle || "");
    setEditMetaDesc(page.metaDescription || "");
    setEditIsPublished(page.isPublished);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage || !editTitle || !editSlug || !editContent) return;

    setLoading(true);
    try {
      const res = await updatePage(editingPage.id, {
        title: editTitle.trim(),
        slug: slugify(editSlug),
        content: editContent,
        metaTitle: editMetaTitle.trim() || undefined,
        metaDescription: editMetaDesc.trim() || undefined,
        isPublished: editIsPublished,
      });

      if (res.success) {
        setEditingPage(null);
        router.refresh();
        window.location.reload();
      } else {
        alert("Sayfa güncellenirken bir hata oluştu.");
      }
    } catch (err) {
      console.error(err);
      alert("Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (page: CMSPageItem) => {
    if (!confirm(`"${page.title}" sayfasını kalıcı olarak silmek istediğinize emin misiniz?`)) return;

    setLoading(true);
    try {
      await deletePage(page.id);
      router.refresh();
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Sayfa silinirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const filteredPages = pages.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Üst Bar: Arama & Yeni Sayfa Ekle Butonu */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sayfa başlığı veya URL slug ile ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="outline"
            className="rounded-2xl text-xs font-bold gap-2 h-10 border-slate-200"
          >
            <Link href="/admin/gorunum/menuler">
              <Globe className="h-4 w-4 text-slate-600" />
              <span>Menülere Ekle</span>
            </Link>
          </Button>

          <Button
            onClick={handleOpenCreateModal}
            className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2 h-10 px-5 shadow-sm"
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Sayfa Oluştur</span>
          </Button>
        </div>
      </div>

      {/* Sayfalar Listesi */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-700" weight="bold" />
            <h2 className="font-heading text-base font-bold text-slate-900">
              Kayıtlı Kurumsal & Bilgilendirme Sayfaları
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            Toplam {filteredPages.length} Sayfa
          </span>
        </div>

        {filteredPages.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground space-y-3">
            <FileText className="h-10 w-10 mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">Henüz sayfa bulunmuyor.</p>
            <p className="text-xs text-slate-400">Yukarıdaki &quot;Yeni Sayfa Oluştur&quot; butonuna basarak ilk sayfanızı ekleyebilirsiniz.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPages.map((page) => {
              const liveUrl = `/sayfa/${page.slug}`;
              return (
                <div
                  key={page.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                      <FileText className="h-5 w-5" weight="bold" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sm text-slate-900">
                          {page.title}
                        </h3>
                        <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50/80 px-2 py-0.5 rounded-md border border-emerald-200/60">
                          /sayfa/{page.slug}
                        </span>
                        {page.isPublished ? (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Yayında
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            Taslak
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                        {page.content.replace(/<[^>]*>/g, "").slice(0, 120)}...
                      </p>

                      <p className="text-[11px] text-slate-400 mt-1.5">
                        Son Güncelleme: {formatDate(page.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {/* Sayfayı Görüntüle */}
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-700 gap-1.5 h-9"
                    >
                      <Link href={liveUrl} target="_blank">
                        <Eye className="h-3.5 w-3.5" />
                        <span>Sitede Gör</span>
                        <ArrowSquareOut className="h-3 w-3 text-slate-400" />
                      </Link>
                    </Button>

                    {/* Düzenle */}
                    <Button
                      onClick={() => handleOpenEditModal(page)}
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 gap-1.5 h-9"
                    >
                      <PencilSimple className="h-3.5 w-3.5 text-emerald-700" weight="bold" />
                      <span>Düzenle</span>
                    </Button>

                    {/* Sil */}
                    <Button
                      onClick={() => handleDelete(page)}
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs font-bold text-slate-400 hover:text-red-600 hover:border-red-200 h-9 px-2.5"
                      title="Sayfayı Sil"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* YENİ SAYFA OLUŞTURMA MODALI */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-5 w-5 text-emerald-700" weight="bold" />
              <span>Yeni Kurumsal / Bilgilendirme Sayfası Oluştur</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-5 mt-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-800">Sayfa Başlığı *</Label>
                <Input
                  value={newTitle}
                  onChange={(e) => handleTitleChangeForNew(e.target.value)}
                  placeholder="Örn: Çiçek Bakım Rehberi"
                  className="rounded-xl text-xs font-semibold h-10"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-800">URL Bağlantı Adresi (Slug) *</Label>
                <div className="flex items-center">
                  <span className="px-3 h-10 flex items-center bg-slate-100 border border-r-0 border-slate-300 rounded-l-xl text-xs text-slate-500 font-mono">
                    /sayfa/
                  </span>
                  <Input
                    value={newSlug}
                    onChange={(e) => setNewSlug(slugify(e.target.value))}
                    placeholder="cicek-bakim-rehberi"
                    className="rounded-r-xl rounded-l-none text-xs font-mono h-10"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Zengin HTML / WYSIWYG Editör */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Sayfa İçeriği (HTML & Zengin Editör) *</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  Başlıklar, kalın metinler, listeler ve görseller ekleyebilirsiniz.
                </span>
              </Label>
              <RichTextEditor
                value={newContent}
                onChange={setNewContent}
                minHeight="320px"
              />
            </div>

            {/* SEO & Meta Ayarları */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Arama Motoru (SEO) Ayarları (İsteğe Bağlı)
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">Özel Meta Başlık (Title)</Label>
                  <Input
                    value={newMetaTitle}
                    onChange={(e) => setNewMetaTitle(e.target.value)}
                    placeholder="Google'da görünecek özel başlık"
                    className="rounded-xl text-xs bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">Özel Meta Açıklama (Description)</Label>
                  <Input
                    value={newMetaDesc}
                    onChange={(e) => setNewMetaDesc(e.target.value)}
                    placeholder="Google arama sonuçları açıklaması"
                    className="rounded-xl text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsPublished}
                  onChange={(e) => setNewIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded-md text-emerald-600 focus:ring-emerald-500"
                />
                <span>Hemen Yayına Al (Aktif)</span>
              </label>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl text-xs"
                >
                  Vazgeç
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6"
                >
                  {loading ? "Oluşturuluyor..." : "Sayfayı Yayınla"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* SAYFA DÜZENLEME MODALI */}
      <Dialog open={!!editingPage} onOpenChange={(open) => !open && setEditingPage(null)}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
              <PencilSimple className="h-5 w-5 text-emerald-700" weight="bold" />
              <span>&quot;{editingPage?.title}&quot; Sayfasını Düzenle</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-5 mt-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-800">Sayfa Başlığı *</Label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Örn: Çiçek Bakım Rehberi"
                  className="rounded-xl text-xs font-semibold h-10"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-800">URL Bağlantı Adresi (Slug) *</Label>
                <div className="flex items-center">
                  <span className="px-3 h-10 flex items-center bg-slate-100 border border-r-0 border-slate-300 rounded-l-xl text-xs text-slate-500 font-mono">
                    /sayfa/
                  </span>
                  <Input
                    value={editSlug}
                    onChange={(e) => setEditSlug(slugify(e.target.value))}
                    placeholder="cicek-bakim-rehberi"
                    className="rounded-r-xl rounded-l-none text-xs font-mono h-10"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Zengin HTML / WYSIWYG Editör */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Sayfa İçeriği (HTML & Zengin Editör) *</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  Başlıklar, kalın metinler, listeler ve görseller ekleyebilirsiniz.
                </span>
              </Label>
              <RichTextEditor
                value={editContent}
                onChange={setEditContent}
                minHeight="320px"
              />
            </div>

            {/* SEO & Meta Ayarları */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Arama Motoru (SEO) Ayarları (İsteğe Bağlı)
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">Özel Meta Başlık (Title)</Label>
                  <Input
                    value={editMetaTitle}
                    onChange={(e) => setEditMetaTitle(e.target.value)}
                    placeholder="Google'da görünecek özel başlık"
                    className="rounded-xl text-xs bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">Özel Meta Açıklama (Description)</Label>
                  <Input
                    value={editMetaDesc}
                    onChange={(e) => setNewMetaDesc(e.target.value)}
                    placeholder="Google arama sonuçları açıklaması"
                    className="rounded-xl text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editIsPublished}
                  onChange={(e) => setEditIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded-md text-emerald-600 focus:ring-emerald-500"
                />
                <span>Sayfa Yayında (Aktif)</span>
              </label>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingPage(null)}
                  className="rounded-xl text-xs"
                >
                  Vazgeç
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6"
                >
                  {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
