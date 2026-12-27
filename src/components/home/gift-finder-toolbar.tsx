"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlass, Funnel, ArrowRight } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

export function GiftFinderToolbar() {
  const router = useRouter();
  const [recipient, setRecipient] = useState("");
  const [occasion, setOccasion] = useState("");
  const [budget, setBudget] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (recipient) params.set("kime", recipient);
    if (occasion) params.set("ozel-gun", occasion);
    if (budget) params.set("butce", budget);

    router.push(`/kategori/tum-cicekler?${params.toString()}`);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-2xs"
      >
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-800 shrink-0">
          <Funnel className="h-4 w-4 text-emerald-700" />
          <span>Doğru Çiçeği Bul</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1 min-w-[280px]">
          {/* Kime */}
          <select
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
          >
            <option value="">Kime? (Tümü)</option>
            <option value="sevgili">Sevgiliye / Eşe</option>
            <option value="anne">Anneye</option>
            <option value="arkadas">Arkadaşa / İş Arkadaşına</option>
            <option value="yeni-anne">Yeni Anneye</option>
          </select>

          {/* Özel Gün */}
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
          >
            <option value="">Özel Gün? (Tümü)</option>
            <option value="dogum-gunu">Doğum Günü</option>
            <option value="yildonumu">Yıldönümü &amp; Aşk</option>
            <option value="tebrik">Tebrik &amp; Yeni İş</option>
            <option value="gecmis-olsun">Geçmiş Olsun</option>
            <option value="ozur">Özür Dilerim</option>
          </select>

          {/* Bütçe */}
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
          >
            <option value="">Bütçe Aralığı</option>
            <option value="0-750">500 TL - 750 TL</option>
            <option value="750-1250">750 TL - 1.250 TL</option>
            <option value="1250-2000">1.250 TL - 2.000 TL</option>
            <option value="2000+">2.000 TL ve Üzeri</option>
          </select>
        </div>

        <Button
          type="submit"
          className="h-9 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 flex items-center gap-1.5 shadow-2xs shrink-0"
        >
          <span>Ürünleri Göster</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </form>
    </section>
  );
}
