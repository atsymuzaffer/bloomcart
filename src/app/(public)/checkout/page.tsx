import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { auth } from "@/lib/auth";
import { getPaymentMethods } from "@/lib/commerce/payment-methods";
import { getDeliverySlots, getGiftNoteTemplates, getPublicSiteSettings } from "@/lib/data/settings";
import { getIyzicoConfig } from "@/lib/iyzico";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Teslimat ve ödeme", robots: { index: false } };

// Ödeme dönüşünde iyzico callback'inin eklediği hata kodları
const PAYMENT_ERRORS: Record<string, string> = {
  "odeme-basarisiz": "Ödeme tamamlanmadı ve kartınızdan çekim yapılmadı. Bilgileriniz duruyor, yeniden deneyebilirsiniz.",
  "odeme-dogrulanamadi": "Ödemenizin sonucunu bankadan henüz alamadık. Tekrar denemeden önce birkaç dakika bekleyip e-postanızı ya da sipariş takibini kontrol edin.",
  "odeme-bulunamadi": "Bu ödeme kaydını bulamadık. Siparişinizi yeniden oluşturabilirsiniz.",
};

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const [session, settings, { hata }] = await Promise.all([auth(), getPublicSiteSettings(), searchParams]);
  if (!session?.user && !settings.guestCheckoutEnabled) redirect("/giris?callbackUrl=/checkout");

  const [slots, templates, iyzico, user] = await Promise.all([
    getDeliverySlots(),
    getGiftNoteTemplates(),
    getIyzicoConfig(),
    session?.user
      ? prisma.user.findUnique({
          where: { id: session.user.id },
          include: { addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] } },
        })
      : null,
  ]);

  return (
    <div className="container-shop py-8 lg:py-12">
      <h1 className="mb-8 font-heading text-3xl font-semibold lg:text-4xl">Teslimat ve ödeme</h1>
      <CheckoutForm
        slots={slots.map(({ id, name, startTime, endTime }) => ({ id, name, startTime, endTime }))}
        templates={templates.map(({ category, title, message }) => ({ category, title, message }))}
        paymentMethods={getPaymentMethods(iyzico.isConfigured, settings.bankTransferEnabled)}
        customer={user && { name: user.name ?? "", phone: user.phone ?? "", email: user.email }}
        addresses={(user?.addresses ?? []).map(({ id, title, fullName, phone, city, district, neighborhood, addressLine }) => ({
          id, title, fullName, phone, city, district, neighborhood: neighborhood ?? "", addressLine,
        }))}
        paymentError={(hata && PAYMENT_ERRORS[hata]) || null}
        seller={{ name: settings.legalName || settings.companyName, address: settings.address, phone: settings.phone, email: settings.email }}
      />
    </div>
  );
}
