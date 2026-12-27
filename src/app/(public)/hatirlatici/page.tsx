"use client";

import { useState } from "react";
import { Bell, Calendar, Sparkle, Heart, CheckCircle, Gift, Envelope, Clock, Tag } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ReminderPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [occasion, setOccasion] = useState("dogum-gunu");
  const [date, setDate] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !date) return;
    setSaved(true);
  };

  return (
    <div className="min-h-[80vh] bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        
        {/* Başlık */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold mb-3">
            <Heart className="h-4 w-4 text-rose-600" />
            <span>Özel Günleri Asla Unutmayın</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900">
            Özel Gün Hatırlatıcı Servisi
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-md mx-auto">
            Doğum günleri, evlilik yıldönümleri veya sevgililer gününü kaydedin; 3 gün önceden size özel %15 indirim kuponunuzla hatırlatalım.
          </p>
        </div>

        {/* Avantaj Kartları */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-2xs">
            <div className="h-10 w-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Clock className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 mt-2">Zamanında Bildirim</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">3 gün önce e-posta uyarısı</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-2xs">
            <div className="h-10 w-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-emerald-700">
              <Tag className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 mt-2">%15 Özel İndirim</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">Her hatırlatmada kupon hediyesi</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-2xs">
            <div className="h-10 w-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-rose-700">
              <Heart className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 mt-2">Florist Rezervasyonu</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">En taze çiçekler sizin için ayrılır</p>
          </div>
        </div>

        {/* Hatırlatıcı Formu */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          {saved ? (
            <div className="text-center py-8 space-y-4">
              <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-slate-900">
                Hatırlatıcınız Başarıyla Kaydedildi!
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Belirttiğiniz tarihten 3 gün önce <strong>{email}</strong> adresinize hatırlatma ve %15 indirim kuponunuz gönderilecektir.
              </p>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 inline-block text-xs font-bold text-emerald-950 mt-4">
                Hoş Geldin Kupon Kodunuz: <span className="underline font-mono">HATIRLA15</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Kimin İçin?</label>
                  <Input
                    type="text"
                    placeholder="Örn: Eşim Merve"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">E-Posta Adresiniz</label>
                  <Input
                    type="email"
                    placeholder="hello@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Özel Gün Türü</label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs sm:text-sm"
                  >
                    <option value="dogum-gunu">Doğum Günü</option>
                    <option value="yildonumu">Evlilik / Tanışma Yıldönümü</option>
                    <option value="anneler-gunu">Anneler Günü</option>
                    <option value="sevgililer-gunu">Sevgililer Günü</option>
                    <option value="diger">Diğer Özel Gün</option>
                  </select>
                </div>


                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Özel Gün Tarihi</label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="rounded-xl"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold gap-2 shadow-md mt-4"
              >
                <Bell className="h-5 w-5" />
                <span>Hatırlatıcıyı Kaydet & %15 İndirim Kazan</span>
              </Button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
