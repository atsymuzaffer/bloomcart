"use client";

import { useState } from "react";
import { Plus, Trash, Sparkle, Tag, PencilSimple } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  createGiftNoteTemplate,
  updateGiftNoteTemplate,
  deleteGiftNoteTemplate,
} from "@/lib/actions/gift-notes";

export interface GiftNoteTemplateItem {
  id: string;
  category: string;
  title: string;
  message: string;
  isActive: boolean;
  order: number;
}

export function GiftNotesManager({ initialTemplates = [] }: { initialTemplates: GiftNoteTemplateItem[] }) {
  const [templates, setTemplates] = useState<GiftNoteTemplateItem[]>(initialTemplates);
  const [loading, setLoading] = useState(false);

  // Yeni Şablon Formu
  const [category, setCategory] = useState("Doğum Günü");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  // Düzenleme State'i
  const [editingTemplate, setEditingTemplate] = useState<GiftNoteTemplateItem | null>(null);

  const categories = [
    "Doğum Günü",
    "Yıldönümü & Aşk",
    "Tebrik & Yeni İş",
    "Özür Dilerim",
    "Geçmiş Olsun",
    "Anneler Günü",
    "Sevgililer Günü",
    "Genel",
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    setLoading(true);
    try {
      const res = await createGiftNoteTemplate({
        category,
        title,
        message,
        order: templates.length + 1,
      });
      if (res.success && res.item) {
        setTemplates((prev) => [...prev, res.item as GiftNoteTemplateItem]);
        setTitle("");
        setMessage("");
      }
    } catch (err) {
      console.error(err);
      alert("İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate || !editingTemplate.title || !editingTemplate.message) return;
    setLoading(true);
    try {
      const res = await updateGiftNoteTemplate(editingTemplate.id, {
        category: editingTemplate.category,
        title: editingTemplate.title,
        message: editingTemplate.message,
      });
      if (res.success && res.item) {
        setTemplates((prev) =>
          prev.map((t) => (t.id === editingTemplate.id ? (res.item as GiftNoteTemplateItem) : t))
        );
        setEditingTemplate(null);
      }
    } catch (err) {
      console.error(err);
      alert("İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    try {
      setTemplates((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isActive: !current } : t))
      );
      await updateGiftNoteTemplate(id, { isActive: !current });
    } catch (err) {
      console.error(err);
      alert("İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu hazır kart notunu silmek istediğinize emin misiniz?")) return;
    try {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      await deleteGiftNoteTemplate(id);
    } catch (err) {
      console.error(err);
      alert("İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin.");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Yeni Kart Notu Ekle */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-1.5">
          <Plus className="h-4 w-4 text-emerald-700" weight="bold" />
          <span>Yeni Hazır Kart Notu Şablonu Ekle</span>
        </h3>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="bg-secondary border border-border rounded-xl p-4 space-y-3.5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-bold text-foreground">Kategori</Label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-border bg-white p-2.5 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-sm font-bold text-foreground">Başlık / Slogan *</Label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Yeni Yaşın Kutlu Olsun"
                  className="w-full rounded-xl border border-border bg-white p-2.5 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-bold text-foreground">Mesaj Metni (Maks 300 Karakter) *</Label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 300))}
                placeholder="Müşterinin sepetinde veya hediye kartında seçebileceği hazır mesaj metni..."
                rows={3}
                className="w-full rounded-xl border border-border bg-white p-3 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden leading-relaxed"
                required
              />
              <span className="text-sm text-muted-foreground font-mono">{message.length} / 300 Karakter</span>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-2"
            >
              {loading ? "Ekleniyor..." : "Şablonu Ekle"}
            </Button>
          </div>
        </form>
      </div>

      {/* 2. Mevcut Şablonlar Kartları */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="text-sm font-bold text-foreground border-b border-border pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkle className="h-4 w-4 text-amber-500" weight="fill" />
            <span>Kayıtlı Hazır Kart Notları ({templates.length})</span>
          </div>
        </h3>

        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                tpl.isActive
                  ? "bg-secondary border-border"
                  : "bg-secondary border-dashed border-border opacity-60"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="bg-emerald-100 text-emerald-800 text-sm font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    <span>{tpl.category}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(tpl.id, tpl.isActive)}
                      className={`text-sm font-bold px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                        tpl.isActive ? "bg-emerald-700 text-white" : "bg-slate-300 text-foreground"
                      }`}
                    >
                      {tpl.isActive ? "Aktif" : "Pasif"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTemplate(tpl)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                      title="Düzenle"
                    >
                      <PencilSimple className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tpl.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Sil"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-foreground">{tpl.title}</h4>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed italic">
                  &quot;{tpl.message}&quot;
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Düzenleme Modalı */}
      <Dialog open={!!editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(null)}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-xl p-6 bg-white border border-border ">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-foreground">
              Kart Notunu Düzenle
            </DialogTitle>
          </DialogHeader>

          {editingTemplate && (
            <form onSubmit={handleUpdate} className="space-y-4 mt-2">
              <div className="bg-secondary border border-border rounded-xl p-4 space-y-3.5">
                <div className="space-y-1.5">
                  <Label className="text-sm font-bold text-foreground">Kategori</Label>
                  <select
                    value={editingTemplate.category}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-white p-2.5 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm font-bold text-foreground">Başlık / Slogan *</Label>
                  <input
                    value={editingTemplate.title}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-white p-2.5 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm font-bold text-foreground">Mesaj Metni *</Label>
                  <textarea
                    rows={4}
                    value={editingTemplate.message}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        message: e.target.value.slice(0, 300),
                      })
                    }
                    className="w-full rounded-xl border border-border bg-white p-3 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden leading-relaxed"
                    required
                  />
                  <span className="text-sm text-muted-foreground font-mono">
                    {editingTemplate.message.length} / 300 Karakter
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingTemplate(null)}
                  className="rounded-xl text-sm px-4"
                >
                  Vazgeç
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-2.5"
                >
                  {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
