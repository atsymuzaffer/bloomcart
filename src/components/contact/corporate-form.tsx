"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "@phosphor-icons/react/ssr";

export function CorporateForm() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    company: "",
    contactName: "",
    email: "",
    phone: "",
    details: "",
  });

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/60 bg-card p-10 text-center"
      >
        <CheckCircle className="h-8 w-8 text-success" aria-hidden />
        <p className="font-medium">Talebiniz alındı!</p>
        <p className="text-sm text-muted-foreground">
          Kurumsal satış ekibimiz 1 iş günü içinde sizinle iletişime geçecektir.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="company">Şirket Adı</Label>
          <Input
            id="company"
            required
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="contactName">Yetkili Ad Soyad</Label>
          <Input
            id="contactName"
            required
            value={form.contactName}
            onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
            className="mt-1.5"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">E-posta</Label>
          <Input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="phone">Telefon</Label>
          <Input
            id="phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="mt-1.5"
          />
        </div>
      </div>
      <div>
        <Label htmlFor="details">Talep Detayı</Label>
        <Textarea
          id="details"
          rows={4}
          placeholder="Yaklaşık sipariş sıklığı, adet ve bütçe hakkında bilgi verebilirsiniz."
          value={form.details}
          onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
          className="mt-1.5"
        />
      </div>
      <Button type="submit" size="lg">
        Talebi Gönder
      </Button>
    </form>
  );
}
