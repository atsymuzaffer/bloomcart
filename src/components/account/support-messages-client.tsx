"use client";

import { useState } from "react";
import { ChatCircleDots, PaperPlaneTilt, Check, Clock } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { submitSupportMessage } from "@/lib/actions/support";
import { formatDate } from "@/lib/format";

interface SupportMessageItem {
  id: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export function SupportMessagesClient({
  messages,
}: {
  messages: SupportMessageItem[];
}) {
  const [subject, setSubject] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) return;

    setIsSubmitting(true);
    const res = await submitSupportMessage({
      subject,
      orderNumber: orderNumber.trim() || undefined,
      message,
    });
    setIsSubmitting(false);

    if (res.success) {
      setSuccess(true);
      setSubject("");
      setOrderNumber("");
      setMessage("");
      setTimeout(() => {
        setSuccess(false);
        window.location.reload();
      }, 2000);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* 1. Yeni Talep / Mesaj Oluştur */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <PaperPlaneTilt className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">Müşteri Temsilcisine Yazın</h3>
            <p className="text-[11px] text-muted-foreground">Siparişiniz, teslimat veya ürünlerle ilgili sorularınızı iletin.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="subject" className="text-xs font-bold text-slate-700">Konu *</Label>
            <Input
              id="subject"
              required
              placeholder="Örn: Teslimat Saati Değişikliği / Kart Notu Düzeltme"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-xl text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="orderNo" className="text-xs font-bold text-slate-700">İlgili Sipariş Numarası (Varsa)</Label>
            <Input
              id="orderNo"
              placeholder="Örn: BB-M2K8..."
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="rounded-xl font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="msg" className="text-xs font-bold text-slate-700">Mesajınız *</Label>
            <Textarea
              id="msg"
              required
              rows={4}
              placeholder="Talebinizi detaylı olarak açıklayınız..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="rounded-xl text-xs"
            />
          </div>

          {success ? (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>Talebiniz müşteri hizmetlerimize iletildi. En kısa sürede yanıtlanacaktır.</span>
            </div>
          ) : (
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs h-11 gap-2"
            >
              <PaperPlaneTilt className="h-4 w-4" />
              {isSubmitting ? "Gönderiliyor..." : "Mesajı Gönder"}
            </Button>
          )}
        </form>
      </div>

      {/* 2. Geçmiş Taleplerim */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <ChatCircleDots className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">Geçmiş Mesajlarım ({messages.length})</h3>
            <p className="text-[11px] text-muted-foreground">Destek ekibimize ilettiğiniz kayıtlar.</p>
          </div>
        </div>

        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-muted-foreground">
            <p className="text-xs">Henüz iletilmiş bir mesaj veya talebiniz bulunmuyor.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-slate-900">{m.subject}</h4>
                  <span className="text-[10px] text-muted-foreground shrink-0 font-mono">
                    {formatDate(new Date(m.createdAt))}
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100">
                  {m.message}
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{m.isRead ? "Temsilci Tarafından İncelendi" : "İletildi (İnceleme Sırasında)"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
