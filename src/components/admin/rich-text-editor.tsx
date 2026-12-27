"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  TextB,
  TextItalic,
  TextUnderline,
  TextStrikethrough,
  TextHOne,
  TextHTwo,
  TextHThree,
  ListBullets,
  ListNumbers,
  Quotes,
  LinkSimple,
  Image as ImageIcon,
  Code,
  Eye,
  Rows,
  Sparkle
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Sayfa içeriğinizi buraya yazın veya HTML formatında düzenleyin...",
  minHeight = "280px",
}: RichTextEditorProps) {
  const [mode, setMode] = useState<"visual" | "html" | "preview">("visual");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Metin içine HTML etiketleri ekleme yardımcısı
  const insertTag = (openTag: string, closeTag: string = "", defaultText: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.substring(start, end) || defaultText;
    const replacement = `${openTag}${selected}${closeTag}`;

    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + openTag.length,
        start + openTag.length + selected.length
      );
    }, 0);
  };

  const handleAddLink = () => {
    const url = prompt("Bağlantı adresini (URL) girin:", "https://");
    if (!url) return;
    insertTag(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-emerald-700 underline font-medium hover:text-emerald-800">`, "</a>", "Bağlantı Metni");
  };

  const handleAddImage = () => {
    const url = prompt("Görsel URL adresini girin:", "/images/placeholder.svg");
    if (!url) return;
    const alt = prompt("Görsel açıklamasını (Alt Text) girin:", "Görsel Açıklaması");
    const imgHtml = `<figure class="my-6"><img src="${url}" alt="${alt || ''}" class="rounded-2xl max-w-full w-full object-cover shadow-sm" /><figcaption class="text-xs text-center text-slate-500 mt-2">${alt || ''}</figcaption></figure>`;
    insertTag(imgHtml, "");
  };

  const handleAddCallout = () => {
    const calloutHtml = `<div class="my-6 p-4 rounded-2xl bg-emerald-50/80 border-l-4 border-emerald-600 text-emerald-950"><p class="font-bold text-sm">💡 Önemli Bilgilendirme</p><p class="text-xs text-emerald-900 mt-1">Önemli notunuzu veya duyurunuzu buraya yazabilirsiniz.</p></div>`;
    insertTag(calloutHtml, "");
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      {/* Araç Çubuğu (Toolbar) */}
      <div className="flex flex-wrap items-center justify-between gap-1 p-2 bg-slate-50/90 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1">
          {/* Başlıklar */}
          <div className="flex items-center bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => insertTag('<h2 class="text-xl font-bold text-slate-900 mt-6 mb-3">', "</h2>", "Ana Başlık")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Başlık 2 (H2)"
            >
              <TextHTwo className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => insertTag('<h3 class="text-lg font-bold text-slate-900 mt-4 mb-2">', "</h3>", "Alt Başlık")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Başlık 3 (H3)"
            >
              <TextHThree className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => insertTag('<p class="text-slate-700 leading-relaxed my-2">', "</p>", "Paragraf metni")}
              className="px-2 py-1 text-[11px] font-bold text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Paragraf (P)"
            >
              P
            </button>
          </div>

          {/* Vurgu & Formatlama */}
          <div className="flex items-center bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => insertTag("<strong>", "</strong>", "Kalın Metin")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Kalın (Bold)"
            >
              <TextB className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => insertTag("<em>", "</em>", "İtalik Metin")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="İtalik (Italic)"
            >
              <TextItalic className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => insertTag("<u>", "</u>", "Altı Çizili")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Altı Çizili (Underline)"
            >
              <TextUnderline className="h-3.5 w-3.5" weight="bold" />
            </button>
          </div>

          {/* Listeler & Alıntılar */}
          <div className="flex items-center bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => insertTag('<ul class="list-disc list-inside space-y-1 my-3 text-slate-700">\n  <li>', "</li>\n  <li>Madde 2</li>\n</ul>", "Madde 1")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Madde İşaretli Liste (Bullet List)"
            >
              <ListBullets className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => insertTag('<ol class="list-decimal list-inside space-y-1 my-3 text-slate-700">\n  <li>', "</li>\n  <li>Adım 2</li>\n</ol>", "Adım 1")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Numaralı Liste (Numbered List)"
            >
              <ListNumbers className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => insertTag('<blockquote class="border-l-4 border-slate-300 pl-4 py-1 italic text-slate-600 my-4">', "</blockquote>", "Önemli alıntı metni")}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Alıntı (Blockquote)"
            >
              <Quotes className="h-3.5 w-3.5" weight="bold" />
            </button>
          </div>

          {/* Medya & Bileşenler */}
          <div className="flex items-center bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={handleAddLink}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Bağlantı Ekle (Link)"
            >
              <LinkSimple className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={handleAddImage}
              className="p-1.5 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Görsel Ekle (Image)"
            >
              <ImageIcon className="h-3.5 w-3.5" weight="bold" />
            </button>
            <button
              type="button"
              onClick={handleAddCallout}
              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors"
              title="Vurgulu Kutu Ekle (Callout)"
            >
              <Sparkle className="h-3.5 w-3.5" weight="bold" />
            </button>
          </div>
        </div>

        {/* Görünüm Modu Seçimi */}
        <div className="flex items-center bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => setMode("visual")}
            className={cn(
              "flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md transition-all",
              mode === "visual"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            )}
          >
            <Rows className="h-3 w-3" />
            <span>Editör</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("html")}
            className={cn(
              "flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md transition-all",
              mode === "html"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            )}
          >
            <Code className="h-3 w-3" />
            <span>HTML Kod</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={cn(
              "flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md transition-all",
              mode === "preview"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            )}
          >
            <Eye className="h-3 w-3" />
            <span>Canlı Önizleme</span>
          </button>
        </div>
      </div>

      {/* Editör / Kod / Önizleme Alanı */}
      <div className="p-3 bg-white" style={{ minHeight }}>
        {mode === "preview" ? (
          <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100 min-h-[260px] prose prose-slate max-w-none text-xs sm:text-sm">
            {value ? (
              <div
                dangerouslySetInnerHTML={{ __html: value }}
                className="space-y-3 leading-relaxed"
              />
            ) : (
              <p className="text-slate-400 italic text-center py-12">
                Önizlenecek içerik bulunmuyor. Yazmaya başlayın...
              </p>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={12}
            className={cn(
              "w-full rounded-xl border border-transparent p-3 text-xs sm:text-[13px] text-slate-900 focus:outline-hidden focus:ring-0 leading-relaxed resize-y",
              mode === "html" ? "font-mono bg-slate-900 text-emerald-400 p-4 rounded-xl" : "bg-white"
            )}
            style={{ minHeight }}
          />
        )}
      </div>

      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
        <span>Format: HTML & Zengin Metin</span>
        <span>{value ? `${value.length} karakter` : "0 karakter"}</span>
      </div>
    </div>
  );
}
