"use client";

import { useState } from "react";
import { MagnifyingGlass, Package, Truck, CheckCircle, Clock, ShieldCheck, Phone, Plant, Gift } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function OrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber && !phone) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSearched(true);
    }, 600);
  };

  return (
    <div className="min-h-[80vh] bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        
        {/* Başlık */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            <Truck className="h-4 w-4" />
            <span>Kurye & Sipariş Takibi</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900">
            Çiçeğinizin Durumunu Sorgulayın
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-md mx-auto">
            Bu örnek ekran canlı sipariş verilerine bağlı değildir.
          </p>
        </div>

        {/* Arama Formu */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Sipariş Numarası
                </label>
                <Input
                  type="text"
                  placeholder="Örn: EXAMPLE-ORDER"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Telefon Numarası
                </label>
                <Input
                  type="tel"
                  placeholder="05XX XXX XX XX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold gap-2 shadow-md"
            >
              <MagnifyingGlass className="h-5 w-5" />
              <span>{loading ? "Sorgulanıyor..." : "Siparişi Sorgula"}</span>
            </Button>
          </form>
        </div>

        {/* Örnek / Arama Sonucu Görünümü */}
        {searched && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-8 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b gap-2">
              <div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-full">
                  Dağıtımda / Kuryede
                </span>
                <h3 className="font-heading text-xl font-bold text-slate-900 mt-2">
                  Sipariş #{orderNumber || "EXAMPLE-ORDER"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Bu ekran örnek bir takip görünümüdür.
                </p>
              </div>
              <div className="text-right sm:text-right">
                <p className="text-xs text-muted-foreground">Tahmini Teslimat</p>
                <p className="text-base font-black text-slate-900">Bugün 15:30 - 17:00</p>
              </div>
            </div>

            {/* Zaman Çizelgesi (Timeline) */}
            <div className="space-y-6">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Sipariş Aşamaları
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center mb-2">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-emerald-950">Sipariş Alındı</span>
                  <span className="text-[10px] text-emerald-800">11:15</span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center mb-2">
                    <Plant className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-emerald-950">Hazırlandı</span>
                  <span className="text-[10px] text-emerald-800">12:40</span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-slate-900 text-white shadow-md">
                  <div className="h-10 w-10 rounded-full bg-white text-slate-900 flex items-center justify-center mb-2">
                    <Truck className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold">Kuryede</span>
                  <span className="text-[10px] text-slate-300">13:10 (Yolda)</span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-slate-50 border border-slate-200 opacity-60">
                  <div className="h-10 w-10 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center mb-2">
                    <Gift className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Teslim Edildi</span>
                  <span className="text-[10px] text-muted-foreground">Bekleniyor</span>
                </div>

              </div>
            </div>


            {/* Kurye Destek Kutusu */}
            <div className="p-4 rounded-2xl bg-slate-50 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-bold text-slate-900">Kurye veya Destek Hattı</p>
                  <p className="text-[11px] text-muted-foreground">+1 (555) 000-0000 numarasından ulaşabilirsiniz.</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
