"use client";

import { useEffect, useState, useTransition } from "react";
import { Clock, CheckCircle, WarningCircle, Sparkle, FloppyDisk } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { updateOrderGiftNote } from "@/lib/actions/checkout";

export interface GiftNoteTemplateItem {
  id: string;
  category: string;
  title: string;
  message: string;
}

interface GiftNoteEditorProps {
  orderNumber: string;
  initialMessage?: string | null;
  giftNoteEditableUntil?: string | null;
  templates?: GiftNoteTemplateItem[];
  accessToken?: string;
}

export function GiftNoteEditor({
  orderNumber,
  initialMessage = "",
  giftNoteEditableUntil,
  templates = [],
  accessToken,
}: GiftNoteEditorProps) {
  const [message, setMessage] = useState(initialMessage || "");
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");

  // Timer hesaplama
  useEffect(() => {
    if (!giftNoteEditableUntil) return;

    const deadline = new Date(giftNoteEditableUntil).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((deadline - now) / 1000));
      setTimeLeft(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [giftNoteEditableUntil]);

  const isExpired = timeLeft === 0;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const categories = ["Tümü", ...Array.from(new Set(templates.map((t) => t.category)))];
  const filteredTemplates =
    selectedCategory === "Tümü"
      ? templates
      : templates.filter((t) => t.category === selectedCategory);

  const handleSave = () => {
    if (isExpired) return;
    setStatusMsg(null);
    startTransition(async () => {
      const res = await updateOrderGiftNote({
        orderNumber,
        giftNote: message,
        accessToken,
      });
      if (res.success) {
        setStatusMsg({ type: "success", text: res.message || "Kart notunuz kaydedildi!" });
      } else {
        setStatusMsg({ type: "error", text: res.error || "Bir hata oluştu." });
      }
    });
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-left">
      {/* Header & Geri Sayım Sayacı */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="font-heading text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkle className="h-5 w-5 text-amber-500" />
            <span>Hediye Kartı Notunuz</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Siparişiniz hazırlanmaya başlamadan önce kart notunuzu düzenleyebilirsiniz.
          </p>
        </div>

        {timeLeft !== null && (
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-xs font-bold ${
              isExpired
                ? "bg-slate-100 text-slate-500"
                : timeLeft < 180
                ? "bg-rose-50 text-rose-600 border border-rose-200 animate-pulse"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>
              {isExpired ? "Süre Sona Erdi" : `Kalan Süre: ${formatTime(timeLeft)}`}
            </span>
          </div>
        )}
      </div>

      {/* Durum Mesajı */}
      {statusMsg && (
        <div
          className={`my-4 flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
            statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <WarningCircle className="h-4 w-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Hazır Şablonlar */}
      {!isExpired && templates.length > 0 && (
        <div className="my-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Hazır Mesaj Şablonları:</span>
            <div className="flex flex-wrap gap-1">
              {categories.slice(0, 5).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
            {filteredTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => setMessage(template.message)}
                className="text-left p-2.5 rounded-xl border border-slate-100 bg-slate-50 hover:bg-emerald-50/60 hover:border-emerald-200 transition-all text-xs group"
              >
                <p className="font-bold text-slate-900 group-hover:text-emerald-900 text-[11px]">
                  {template.title}
                </p>
                <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                  {template.message}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Textarea */}
      <div className="mt-4 space-y-1.5">
        <Textarea
          value={message}
          disabled={isExpired || isPending}
          onChange={(e) => setMessage(e.target.value.slice(0, 300))}
          placeholder="Sevdiklerinize iletmek istediğiniz özel mesajınızı buraya yazın..."
          className="min-h-[100px] rounded-xl text-xs sm:text-sm resize-none disabled:bg-slate-50 disabled:text-slate-500"
        />
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{message.length} / 300 karakter</span>
          {isExpired && (
            <span className="text-amber-700 font-medium">
              Süre dolduğu için kart notu artık kilitlenmiştir.
            </span>
          )}
        </div>
      </div>

      {/* Kaydet Butonu */}
      {!isExpired && (
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending || isExpired}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl px-5 h-9 flex items-center gap-1.5"
          >
            <FloppyDisk className="h-4 w-4" />
            <span>{isPending ? "Kaydediliyor..." : "Kart Notunu Güncelle"}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
