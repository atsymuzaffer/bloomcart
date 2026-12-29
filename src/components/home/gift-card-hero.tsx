"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";

export interface HeroOccasion {
  name: string;
  href: string;
  /** Kart notu şablonlarından gelen öneriler. */
  messages: string[];
}

export const CARD_LIMIT = 300;

/**
 * Sitenin açılışı: ziyaretçi önce kartı yazar, sonra çiçeği seçer.
 * Yazdığı not tarayıcıda saklanır ve ödeme adımında hazır gelir.
 */
export function GiftCardHero({ occasions, image }: { occasions: HeroOccasion[]; image?: string | null }) {
  const mounted = useMounted();
  const saved = useUIStore((s) => s.cardMessage);
  const setCardMessage = useUIStore((s) => s.setCardMessage);
  const [selected, setSelected] = useState<HeroOccasion | null>(null);
  const [suggestion, setSuggestion] = useState(0);
  const message = mounted ? saved : "";

  const suggest = (occasion: HeroOccasion, index: number) => {
    if (occasion.messages.length === 0) return;
    setSuggestion(index);
    setCardMessage(occasion.messages[index % occasion.messages.length]);
  };

  const choose = (occasion: HeroOccasion) => {
    setSelected(occasion);
    // Kendi yazdığı notun üzerine öneri yazılmaz
    const isSuggested = occasions.some((o) => o.messages.includes(message));
    if (!message.trim() || isSuggested) suggest(occasion, 0);
  };

  return (
    <section className="overflow-hidden bg-mist">
      <div className="container-shop grid items-center gap-x-8 lg:min-h-[38rem] lg:grid-cols-[1fr_1.05fr]">
        <div className="pb-4 pt-10 lg:py-16">
          <h1 className="max-w-xl font-heading text-[2.5rem] font-bold leading-[1.02] tracking-tight sm:text-6xl">
            Önce kartı yazın, çiçeği ona göre seçin
          </h1>
          <p className="mt-5 max-w-md text-lg text-slate-700">
            Ne için gönderdiğinizi söyleyin, kart notuna birlikte başlayalım. Not siparişinizle birlikte gelir.
          </p>
          {occasions.length > 0 && (
            <div role="group" aria-label="Gönderim nedeni" className="mt-7 flex flex-wrap gap-2">
              {occasions.map((occasion) => (
                <button
                  key={occasion.name}
                  type="button"
                  aria-pressed={selected?.name === occasion.name}
                  onClick={() => choose(occasion)}
                  className={cn(
                    "min-h-11 rounded-full bg-white px-5 text-base font-medium hover:bg-emerald-50",
                    selected?.name === occasion.name && "bg-primary text-white hover:bg-primary"
                  )}
                >
                  {occasion.name}
                </button>
              ))}
            </div>
          )}
          <Button asChild size="lg" className="mt-8 hidden lg:inline-flex">
            <Link href={selected?.href ?? "/cicekler"}>{selected ? `${selected.name} çiçeklerini gör` : "Çiçekleri gör"}</Link>
          </Button>
        </div>

        <div className="relative mx-auto w-full max-w-lg self-end pb-8 lg:max-w-none lg:pb-0">
          <Image
            src={image || "/images/hero-buket.svg"}
            alt=""
            width={800}
            height={1000}
            preload
            className="mx-auto -mb-44 w-[86%] sm:-mb-52 lg:-mb-24 lg:mt-6 lg:w-[74%]"
          />
          <div className="gift-card relative mx-auto w-[92%] max-w-md -rotate-2 p-6 sm:p-7 lg:absolute lg:bottom-10 lg:left-0 lg:w-96">
            <label htmlFor="kart-notu" className="block text-sm font-medium text-slate-600">Kart notunuz</label>
            <textarea
              id="kart-notu"
              rows={4}
              maxLength={CARD_LIMIT}
              value={message}
              onChange={(event) => setCardMessage(event.target.value)}
              placeholder="Canım annem, iyi ki varsın…"
              className="mt-1 w-full resize-none bg-transparent font-hand text-[1.75rem] leading-[1.15] text-slate-900 outline-none placeholder:text-slate-400"
            />
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span className="tabular-nums">{message.length}/{CARD_LIMIT}</span>
              {selected && selected.messages.length > 1 && (
                <button type="button" onClick={() => suggest(selected, suggestion + 1)} className="font-semibold text-primary underline underline-offset-4">Başka öneri</button>
              )}
            </div>
          </div>
          <Button asChild size="lg" className="mt-6 w-full lg:hidden">
            <Link href={selected?.href ?? "/cicekler"}>{selected ? `${selected.name} çiçeklerini gör` : "Çiçekleri gör"}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
