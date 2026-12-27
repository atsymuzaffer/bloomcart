import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getIyzicoConfig } from "@/lib/iyzico";
import { getDeliverySlots } from "@/lib/data/settings";

export const metadata = {
  title: "Güvenli Ödeme & Teslimat | Florist Commerce",
};

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/giris?callbackUrl=/checkout");
  }

  const [zones, deliverySlots, iyzicoConfig] = await Promise.all([
    prisma.deliveryZone.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
    getDeliverySlots(),
    getIyzicoConfig(),
  ]);

  const zoneData = zones.map((z) => ({
    id: z.id,
    name: z.name,
    districts: z.districts,
    fee: Number(z.fee),
    sameDayCutoffTime: z.sameDayCutoffTime,
  }));

  const slotsData = deliverySlots.map((s) => ({
    value: `${s.startTime}-${s.endTime}`,
    label: s.name,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
          Güvenli Ödeme & Teslimat
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Alıcı, gönderici ve teslimat zamanı bilgilerinizi eksiksiz doldurarak siparişinizi tamamlayabilirsiniz.
        </p>
      </div>

      <CheckoutForm
        zones={zoneData}
        deliverySlots={slotsData}
        iyzicoEnabled={iyzicoConfig.isConfigured}
      />
    </div>
  );
}
