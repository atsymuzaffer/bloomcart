"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { uploadMedia, deleteMedia } from "@/lib/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  Trash, 
  Image as ImageIcon, 
  MagnifyingGlass, 
  UploadSimple, 
  Link as LinkIcon, 
  X, 
  Copy, 
  Check, 
  Eye 
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MediaItem {
  id: string;
  url: string;
  altText: string | null;
  folder: string | null;
  createdAt: Date;
}

export function MediaLibrary({ initialMedia }: { initialMedia: MediaItem[] }) {
  const [mediaList, setMediaList] = useState<MediaItem[]>(initialMedia);
  const [search, setSearch] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  // Upload modal state
  const [uploadTab, setUploadTab] = useState<"file" | "url">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileAltText, setFileAltText] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [urlAltText, setUrlAltText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredMedia = mediaList.filter((m) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return (
      (m.altText || "").toLowerCase().includes(q) ||
      m.url.toLowerCase().includes(q) ||
      (m.folder || "").toLowerCase().includes(q)
    );
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      if (!fileAltText) {
        // Auto-generate title from filename
        const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
        setFileAltText(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      if (!fileAltText) {
        const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
        setFileAltText(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }
    }
  };

  const handleUploadFile = async () => {
    if (!selectedFile) return alert("Lütfen bir görsel dosyası seçiniz.");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("altText", fileAltText);
      formData.append("folder", "uploads");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Görsel yüklenirken bir hata oluştu.");
      }

      window.location.reload();
    } catch (err) {
      alert((err instanceof Error && err.message) || "Yükleme başarısız oldu.");
      setLoading(false);
    }
  };

  const handleUploadUrl = async () => {
    if (!urlInput.trim()) return alert("Lütfen geçerli bir görsel linki giriniz.");
    setLoading(true);
    try {
      await uploadMedia({ url: urlInput.trim(), altText: urlAltText.trim(), folder: "general" });
      window.location.reload();
    } catch (err) {
      alert((err instanceof Error && err.message) || "Ekleme başarısız oldu.");
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm("Bu görseli silmek istediğinize emin misiniz? (Kullanıldığı yerlerde kırık görünebilir)")) return;
    
    setLoading(true);
    try {
      await deleteMedia(id);
      setMediaList((prev) => prev.filter((m) => m.id !== id));
      if (selectedMedia?.id === id) {
        setSelectedMedia(null);
      }
    } catch (err) {
      alert((err instanceof Error && err.message) || "Silme işlemi başarısız.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (url: string, id: string) => {
    const fullUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Arama & Aksiyon Barı */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-xl border border-border">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Görsel açıklaması (alt text) veya link ile ara..."
            className="pl-10 rounded-xl text-sm h-10 border-border bg-secondary"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-muted-foreground bg-secondary px-3.5 py-2 rounded-xl">
            {filteredMedia.length} / {mediaList.length} Görsel
          </span>
          <Button 
            onClick={() => setIsUploadOpen(true)}
            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm gap-2 h-10 px-5 "
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Görsel Yükle</span>
          </Button>
        </div>
      </div>

      {/* Görsel Izgarası */}
      {filteredMedia.length === 0 ? (
        <div className="py-20 text-center flex flex-col items-center justify-center text-muted-foreground bg-white border border-dashed border-border rounded-xl">
          <ImageIcon className="h-12 w-12 mb-3 opacity-40 text-muted-foreground" />
          <p className="text-sm font-bold text-foreground">Aramanıza uygun görsel bulunamadı.</p>
          <p className="text-sm text-muted-foreground mt-1">Farklı bir arama kelimesi deneyebilir veya yeni görsel yükleyebilirsiniz.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredMedia.map((media) => (
            <div 
              key={media.id} 
              onClick={() => setSelectedMedia(media)}
              className="group relative rounded-xl border border-border overflow-hidden bg-white hover:hover:border-emerald-300 transition-all cursor-pointer flex flex-col"
            >
              {/* Sağ Üstteki Silme (Çarpı) Butonu */}
              <button
                type="button"
                onClick={(e) => handleDelete(media.id, e)}
                title="Görseli Sil"
                aria-label="Görseli Sil"
                className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-muted-foreground border border-border transition-all hover:bg-rose-600 hover:text-white hover:border-rose-600 hover:scale-110 active:scale-95 opacity-80 group-hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" weight="bold" />
              </button>

              {/* Görsel Alanı */}
              <div className="aspect-square relative w-full overflow-hidden bg-secondary flex items-center justify-center">
                {media.url ? (
                  <Image 
                    src={media.url} 
                    alt={media.altText || "Medya görseli"} 
                    fill 
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105" 
                    unoptimized
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                )}

                {/* Hover İpucu */}
                <div className="absolute inset-0 bg-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="bg-white/95 text-emerald-900 text-sm font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    <span>Önizle</span>
                  </div>
                </div>
              </div>

              {/* Başlık / Alt Text */}
              <div className="p-2.5 text-sm truncate text-foreground bg-white border-t border-border font-medium">
                {media.altText || "İsimsiz görsel"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 1. YENİ GÖRSEL YÜKLE MODALI */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="max-w-lg rounded-xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
              <UploadSimple className="h-5 w-5 text-emerald-700" />
              <span>Görsel Yükle / Ekle</span>
            </DialogTitle>
          </DialogHeader>

          {/* Sekmeler */}
          <div className="flex border-b border-border mt-2">
            <button
              type="button"
              onClick={() => setUploadTab("file")}
              className={`flex-1 pb-2.5 text-sm font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
                uploadTab === "file" 
                  ? "border-emerald-600 text-emerald-800" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <UploadSimple className="h-4 w-4" />
              <span>Dosya Yükle</span>
            </button>
            <button
              type="button"
              onClick={() => setUploadTab("url")}
              className={`flex-1 pb-2.5 text-sm font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
                uploadTab === "url" 
                  ? "border-emerald-600 text-emerald-800" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <LinkIcon className="h-4 w-4" />
              <span>Link (URL) ile Ekle</span>
            </button>
          </div>

          {/* Sekme 1: Dosya Yükle */}
          {uploadTab === "file" && (
            <div className="space-y-4 pt-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border hover:border-emerald-400 bg-secondary hover:bg-emerald-50/30 rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="relative h-36 w-36 rounded-xl overflow-hidden border border-border mb-1">
                    <Image src={previewUrl} alt="Seçilen görsel" fill className="object-cover" />
                  </div>
                ) : (
                  <div className="h-12 w-12 rounded-full bg-emerald-100/70 text-emerald-700 flex items-center justify-center mb-1">
                    <UploadSimple className="h-6 w-6" />
                  </div>
                )}

                <p className="text-sm font-bold text-foreground">
                  {selectedFile ? selectedFile.name : "Görseli buraya sürükleyin veya dosya seçin"}
                </p>
                <p className="text-sm text-muted-foreground">
                  PNG, JPG, WEBP, SVG veya GIF (Maks. 10MB)
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-foreground">Görsel Başlığı / SEO Alt Text</label>
                <Input
                  value={fileAltText}
                  onChange={(e) => setFileAltText(e.target.value)}
                  placeholder="Örn: 21'li Kırmızı Gül Buketi"
                  className="rounded-xl text-sm h-10"
                />
              </div>

              <Button
                onClick={handleUploadFile}
                disabled={!selectedFile || loading}
                className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold h-11"
              >
                {loading ? "Yükleniyor..." : "Görseli Sunucuya Yükle"}
              </Button>
            </div>
          )}

          {/* Sekme 2: URL ile Ekle */}
          {uploadTab === "url" && (
            <div className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-foreground">Görsel URL Adresi</label>
                <Input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://orneksite.com/gorsel.jpg"
                  className="rounded-xl text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-foreground">Görsel Başlığı / SEO Alt Text</label>
                <Input
                  value={urlAltText}
                  onChange={(e) => setUrlAltText(e.target.value)}
                  placeholder="Örn: Pembe Orkide Aranjmanı"
                  className="rounded-xl text-sm h-10"
                />
              </div>

              <Button
                onClick={handleUploadUrl}
                disabled={!urlInput.trim() || loading}
                className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold h-11"
              >
                {loading ? "Ekleniyor..." : "Medyaya Ekle"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 2. GÖRSEL TAM BOYUT ÖNİZLEME & DETAY MODALI (LIGHTBOX) */}
      <Dialog open={!!selectedMedia} onOpenChange={(open) => !open && setSelectedMedia(null)}>
        <DialogContent className="max-w-2xl rounded-xl p-6">
          {selectedMedia && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <DialogTitle className="text-base font-bold text-foreground truncate max-w-md">
                  {selectedMedia.altText || "Görsel Önizlemesi"}
                </DialogTitle>
              </div>

              {/* Büyük Görsel Alanı */}
              <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden bg-secondary border border-border flex items-center justify-center">
                <Image
                  src={selectedMedia.url}
                  alt={selectedMedia.altText || "Görsel"}
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>

              {/* Detaylar & Link Kopyalama */}
              <div className="space-y-3 bg-secondary p-4 rounded-xl border border-border text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-muted-foreground shrink-0">Dosya Yolu:</span>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <code className="bg-white px-2.5 py-1 rounded-lg border border-border text-foreground text-sm truncate flex-1">
                      {selectedMedia.url}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopy(selectedMedia.url, selectedMedia.id)}
                      className="rounded-xl text-sm gap-1.5 h-8 px-3 shrink-0"
                    >
                      {copiedId === selectedMedia.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">Kopyalandı!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>Linki Kopyala</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {selectedMedia.altText && (
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-muted-foreground">SEO Açıklaması:</span>
                    <span className="text-foreground font-medium">{selectedMedia.altText}</span>
                  </div>
                )}
              </div>

              {/* Aksiyonlar */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(selectedMedia.id)}
                  disabled={loading}
                  className="rounded-xl text-sm gap-1.5 font-bold"
                >
                  <Trash className="h-4 w-4" />
                  <span>Bu Görseli Sil</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedMedia(null)}
                  className="rounded-xl text-sm font-bold"
                >
                  Kapat
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
