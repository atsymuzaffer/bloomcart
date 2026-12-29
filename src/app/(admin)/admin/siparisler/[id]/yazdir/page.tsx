import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { PrintButton } from "@/components/admin/print-button";
import { requirePagePermission } from "@/lib/authz";
import { getPublicSiteSettings } from "@/lib/data/settings";
import { formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Yazdır" };

/** Kuryeye verilecek teslimat fişi (fiyatsız) ve çiçeğe takılacak not kartı. */
export default async function PrintOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePagePermission("orders.view");
  const { id } = await params;
  const [order, settings] = await Promise.all([prisma.order.findUnique({ where: { id }, include: { items: true } }), getPublicSiteSettings()]);
  if (!order) notFound();
  const address = order.addressSnapshot as { city?: string; district?: string; neighborhood?: string | null; addressLine?: string };

  return (
    <>
      <div className="print:hidden"><PageHeader title="Fiş ve kart" text="İlk sayfa kurye için, ikinci sayfa çiçeğe takılacak karttır."><PrintButton /></PageHeader></div>
      <div className="space-y-8 print:space-y-0">
        <section className="mx-auto max-w-2xl space-y-5 border border-border bg-white p-8 print:break-after-page print:border-0">
          <div className="flex justify-between border-b border-black pb-3"><strong className="text-xl">{settings.siteName}</strong><span className="text-lg">{order.orderNumber}</span></div>
          <p className="text-2xl font-semibold">{formatDeliveryDay(order.deliveryDate)}, {order.deliveryTimeSlot}</p>
          <div className="text-lg"><p className="font-semibold">{order.recipientName}, {order.recipientPhone}</p><p>{[address.neighborhood, address.addressLine].filter(Boolean).join(", ")}</p><p className="font-semibold">{address.district} / {address.city}</p></div>
          <ul className="border-y border-black py-3 text-lg">{order.items.map((item) => <li key={item.id}>{item.quantity} × {item.productNameSnapshot}{item.variantLabel && ` (${item.variantLabel})`}</li>)}</ul>
          {order.ribbonColor && <p>Kurdele: {order.ribbonColor}</p>}
          {order.isAnonymous ? <p className="border-2 border-black p-3 text-lg font-semibold">Gönderenin adını alıcıya söylemeyin.</p> : <p>Gönderen: {order.senderName}</p>}
          {order.adminNote && <p>Not: {order.adminNote}</p>}
          <p className="pt-8">Teslim alan (ad, imza): ______________________________</p>
        </section>
        {order.cardMessage && (
          <section className="mx-auto grid min-h-96 max-w-xl place-items-center bg-white p-12 text-center">
            <div><p className="whitespace-pre-line font-hand text-4xl leading-tight">{order.cardMessage}</p>{!order.isAnonymous && <p className="mt-8 text-lg">{order.senderName}</p>}</div>
          </section>
        )}
      </div>
    </>
  );
}
