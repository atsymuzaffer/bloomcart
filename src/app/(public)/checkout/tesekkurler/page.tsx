import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClearCartOnSuccess } from "@/components/order/order-actions";
import { OrderView } from "@/components/order/order-view";
import { auth } from "@/lib/auth";
import { getCustomerOrder } from "@/lib/data/orders";
import { isEmailConfigured } from "@/lib/email";

export const metadata: Metadata = { title: "Siparişiniz alındı", robots: { index: false }, referrer: "no-referrer" };

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ siparis?: string; anahtar?: string }> }) {
  const [{ siparis, anahtar }, session] = await Promise.all([searchParams, auth()]);
  const order = siparis ? await getCustomerOrder(siparis, { userId: session?.user?.id, token: anahtar }) : null;
  if (!order) notFound();

  return (
    <div className="container-shop py-10 lg:py-14">
      <ClearCartOnSuccess />
      <h1 className="font-heading text-4xl font-semibold lg:text-5xl">Siparişinizi aldık</h1>
      <p className="mb-10 mt-3 text-lg text-slate-700">
        Sipariş numaranız <strong className="select-all">{order.orderNumber}</strong>.
        {isEmailConfigured && order.customerEmail && ` Ayrıntıları ${order.customerEmail} adresine gönderdik.`}
      </p>
      <OrderView order={order} accessToken={anahtar} />
    </div>
  );
}
