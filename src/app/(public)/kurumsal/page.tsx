import { CorporateForm } from "@/components/contact/corporate-form";
import { Buildings, Percent, Truck } from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Kurumsal Siparişler | Florist Commerce",
};

const perks = [
  {
    icon: Percent,
    title: "Özel Fiyatlandırma",
    description: "Düzenli veya toplu siparişlerde kurumlara özel indirimler.",
  },
  {
    icon: Truck,
    title: "Planlı Teslimat",
    description: "Ofis açılışı, etkinlik veya haftalık abonelik teslimatları.",
  },
  {
    icon: Buildings,
    title: "Fatura ve Sözleşme",
    description: "Kurumsal fatura kesimi ve yıllık anlaşma imkanı.",
  },
];

export default function CorporatePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-4xl font-semibold">Kurumsal Siparişler</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Ofisleriniz, etkinlikleriniz veya müşterilerinize göndereceğiniz
        hediyeler için toptan çiçek çözümleri sunuyoruz.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {perks.map((perk) => (
          <div
            key={perk.title}
            className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <perk.icon className="h-5 w-5" aria-hidden />
            </div>
            <p className="font-medium">{perk.title}</p>
            <p className="text-sm text-muted-foreground">{perk.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 max-w-xl">
        <CorporateForm />
      </div>
    </div>
  );
}
