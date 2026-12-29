"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getMediaAssets } from "@/lib/actions/media";
import { Image as ImageIcon, MagnifyingGlass, Check, } from "@phosphor-icons/react/ssr";
import { Loader2 } from "lucide-react";

export function MediaPickerModal({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string) => void;
}) {
  const [media, setMedia] = useState<Awaited<ReturnType<typeof getMediaAssets>>>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      getMediaAssets()
        .then((data) => {
          setMedia(data || []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [open]);

  const filteredMedia = media.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return (
      (item.altText || "").toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      (item.folder || "").toLowerCase().includes(q)
    );
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] rounded-xl p-6 flex flex-col overflow-hidden">
        <DialogHeader className="pb-2 border-b border-border">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-emerald-700" />
              <span>Medya Kütüphanesinden Seç</span>
            </DialogTitle>
            <span className="text-sm font-semibold text-muted-foreground bg-secondary px-3 py-1 rounded-full">
              {filteredMedia.length} Görsel
            </span>
          </div>
        </DialogHeader>

        {/* Arama Kutusu */}
        <div className="relative my-3">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Görsel açıklaması (alt text) veya ada göre filtrele..."
            className="pl-10 rounded-xl text-sm h-9.5 border-border bg-secondary"
          />
        </div>

        {/* Medya Izgarası */}
        <div 
          className="flex-1 overflow-y-auto scrollbar-none pr-1 min-h-[300px] max-h-[480px]"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mb-2" />
              <p className="text-sm font-semibold">Görseller yükleniyor...</p>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-xl bg-secondary">
              <ImageIcon className="h-10 w-10 mb-2 text-muted-foreground opacity-60" />
              <p className="text-sm font-bold text-foreground">Görsel bulunamadı.</p>
              <p className="text-sm text-muted-foreground mt-1">Medya Kütüphanesine yeni görsel yükleyerek buraya ekleyebilirsiniz.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 pb-2">
              {filteredMedia.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.url);
                    onOpenChange(false);
                  }}
                  className="group relative aspect-square rounded-xl border border-border overflow-hidden bg-secondary hover:border-emerald-500 hover:ring-2 hover:ring-emerald-400/50 transition-all flex flex-col cursor-pointer text-left hover:"
                >
                  <div className="relative w-full h-full">
                    {item.url ? (
                      <Image 
                        src={item.url} 
                        alt={item.altText || ""} 
                        fill 
                        sizes="(max-width: 768px) 33vw, 16vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105" 
                        unoptimized 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}

                    {/* Hover Seç Rozeti */}
                    <div className="absolute inset-0 bg-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-emerald-700 text-white text-sm font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="h-3 w-3" weight="bold" />
                        <span>Seç</span>
                      </span>
                    </div>
                  </div>

                  {item.altText && (
                    <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-xs p-1 text-sm text-white truncate font-medium">
                      {item.altText}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
