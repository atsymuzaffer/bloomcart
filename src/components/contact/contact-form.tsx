"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "@phosphor-icons/react/ssr";
import { submitContactMessage } from "@/lib/actions/settings";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", subject: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await submitContactMessage(form);
      if (res.success) {
        setSubmitted(true);
      } else {
        setError(res.error || "Mesajınız iletilemedi, lütfen tekrar deneyin.");
      }
    } catch (err) {
      setError("Bir hata oluştu, lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-10 text-center"
      >
        <CheckCircle className="h-10 w-10 text-emerald-600" aria-hidden />
        <p className="font-bold text-base text-slate-900">Mesajınız başarıyla iletildi!</p>
        <p className="text-xs text-muted-foreground max-w-xs">
          Müşteri temsilcilerimiz en kısa sürede sizinle e-posta veya telefon üzerinden iletişime geçecektir.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="contact-name" className="text-xs font-bold text-slate-700">Adınız ve Soyadınız</Label>
          <Input
            id="contact-name"
            required
            placeholder="Ad Soyad"
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            className="mt-1.5 rounded-xl text-xs"
          />
        </div>
        <div>
          <Label htmlFor="contact-phone" className="text-xs font-bold text-slate-700">Telefon Numaranız</Label>
          <Input
            id="contact-phone"
            type="tel"
            placeholder="05XX XXX XX XX"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="mt-1.5 rounded-xl text-xs"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="contact-email" className="text-xs font-bold text-slate-700">E-Posta Adresiniz</Label>
          <Input
            id="contact-email"
            type="email"
            required
            placeholder="hello@example.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="mt-1.5 rounded-xl text-xs"
          />
        </div>
        <div>
          <Label htmlFor="contact-subject" className="text-xs font-bold text-slate-700">Konu</Label>
          <Input
            id="contact-subject"
            placeholder="Örn: Sipariş Durumu / Özel Buket"
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            className="mt-1.5 rounded-xl text-xs"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="contact-message" className="text-xs font-bold text-slate-700">Mesajınız</Label>
        <Textarea
          id="contact-message"
          required
          rows={4}
          placeholder="İletmek istediğiniz soru veya talebi detaylıca yazın..."
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          className="mt-1.5 rounded-xl text-xs"
        />
      </div>

      {error && <p className="text-xs text-destructive font-medium">{error}</p>}

      <Button type="submit" disabled={loading} size="lg" className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs">
        {loading ? "İletiliyor..." : "Mesajı Gönder"}
      </Button>
    </form>
  );
}

