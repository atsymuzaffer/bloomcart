import { Truck, Plant, ShieldCheck, Gift } from "@phosphor-icons/react/ssr";

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: "Aynı Gün Teslimat",
    subtitle: "Özel soğutmalı kurye filosuyla kapınızda",
  },
  {
    icon: Plant,
    title: "%100 Taze Kesim",
    subtitle: "Doğrudan seradan taze hasat garantisi",
  },
  {
    icon: Gift,
    title: "Özel Hediye Kartı",
    subtitle: "Mühürlü zarfında kişisel mesajınız",
  },
  {
    icon: ShieldCheck,
    title: "3D Güvenli Ödeme",
    subtitle: "256-bit SSL ve BDDK lisanslı altyapı",
  },
];

export function WhyUsSection() {
  return (
    <section className="border-y border-slate-100 bg-slate-50/70 py-6 my-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shadow-2xs">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

