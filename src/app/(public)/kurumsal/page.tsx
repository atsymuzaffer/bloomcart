import type { Metadata } from "next";
import { CorporateForm } from "@/components/contact/corporate-form";

export const metadata: Metadata = { title: "Kurumsal siparişler", description: "Ofis, etkinlik ve toplu hediye siparişleri için teklif isteyin." };

const REASONS = [
  { title: "Toplu hediye", text: "Çalışan ve müşterileriniz için tek siparişte çok adres." },
  { title: "Etkinlik ve açılış", text: "Masa düzenlemeleri, karşılama çiçekleri, açılış çelenkleri." },
  { title: "Düzenli ofis çiçeği", text: "Belirlediğiniz günlerde yenilenen resepsiyon ve toplantı odası çiçekleri." },
];

export default function CorporatePage() {
  return (
    <div className="container-shop grid gap-12 py-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-16">
      <div>
        <h1 className="font-heading text-4xl font-semibold lg:text-5xl">Şirketiniz için çiçek</h1>
        <p className="mt-3 text-lg text-muted-foreground">Ne istediğinizi yazın, size özel teklifle dönelim. Kurumsal fatura kesilir.</p>
        <dl className="mt-8 space-y-6">
          {REASONS.map((reason) => <div key={reason.title}><dt className="text-lg font-semibold">{reason.title}</dt><dd className="text-slate-700">{reason.text}</dd></div>)}
        </dl>
      </div>
      <CorporateForm />
    </div>
  );
}
