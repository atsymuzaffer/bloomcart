"use client";

import { useState } from "react";
import { Sparkle, ChatText, Check } from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  {
    name: "Aşk & Romantizm",
    messages: [
      "Hayatımın en güzel çiçeğine... Seni her geçen gün daha çok seviyorum.",
      "Gözlerin gibi parlak, kalbin gibi taze... İyi ki varsın biriciğim.",
      "Varlığınla hayatımı bir bahçeye çevirdiğin için teşekkür ederim sevgilim.",
      "Seninle geçen her an bahar tazeliğinde. Seni çok seviyorum!",
    ],
  },
  {
    name: "Doğum Günü",
    messages: [
      "Yeni yaşın sana sağlık, mutluluk ve tüm güzellikleri getirsin. Doğum günün kutlu olsun!",
      "Dünyaya gelişinle hayatımıza neşe kattın. Nice mutlu, huzurlu ve çiçek gibi yaşlara!",
      "Gülüşün hiçbir zaman yüzünden eksik olmasın. İyi ki doğdun, iyi ki varsın!",
    ],
  },
  {
    name: "Tebrik & Yeni İş",
    messages: [
      "Yeni görevinde üstün başarılar dilerim, her şey gönlünce olsun!",
      "Başarılarının devamını diler, yeni başlangıcının sana uğur getirmesini temenni ederim.",
      "Azmin ve emeğinle harika işler başaracağına inancım tam. Tebrik ederim!",
    ],
  },
  {
    name: "Özür Dilerim",
    messages: [
      "Seni kırdığım için çok üzgünüm. Lütfen beni affet, sensiz her şey eksik.",
      "Küçük bir anlık hata kalbini kırmasın. Seni çok seviyorum ve özür diliyorum.",
    ],
  },
  {
    name: "Geçmiş Olsun",
    messages: [
      "En kısa zamanda sağlığına kavuşup aramıza dönmen dileğiyle. Çok geçmiş olsun!",
      "Bu taze çiçekler sana moral ve güç versin. Acil şifalar diliyorum.",
    ],
  },
];


interface CardMessageTemplatesProps {
  onSelectMessage: (msg: string) => void;
}

export function CardMessageTemplates({ onSelectMessage }: CardMessageTemplatesProps) {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="rounded-xl border-dashed border-primary/40 text-primary text-xs hover:bg-emerald-50 gap-1.5 h-8"
      >
        <Sparkle className="h-3.5 w-3.5" />
        <span>Hazır Kart Notu Şablonları</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg flex items-center gap-2">
              <ChatText className="h-5 w-5 text-primary" />
              <span>Hazır Çiçek Kartı Notları</span>
            </DialogTitle>
          </DialogHeader>

          {/* Kategori Butonları */}
          <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-100">
            {CATEGORIES.map((cat, idx) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setActiveCategory(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeCategory === idx
                    ? "bg-primary text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Mesaj Listesi */}
          <div className="space-y-2.5 max-h-72 overflow-y-auto py-2 pr-1">
            {CATEGORIES[activeCategory].messages.map((msg, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  onSelectMessage(msg);
                  setOpen(false);
                }}
                className="w-full text-left p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:border-primary hover:bg-emerald-50/40 transition-all text-xs text-slate-800 leading-relaxed group"
              >
                <div className="flex items-start justify-between gap-2">
                  <p>&quot;{msg}&quot;</p>
                  <span className="shrink-0 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Kullan ↵
                  </span>
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
