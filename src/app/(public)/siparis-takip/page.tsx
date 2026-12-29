import type { Metadata } from "next";
import Link from "next/link";
import { OrderView } from "@/components/order/order-view";
import { TrackingForm } from "@/components/order/tracking-form";
import { auth } from "@/lib/auth";
import { getCustomerOrder } from "@/lib/data/orders";

export const metadata: Metadata = {
  title: "Sipariş takibi",
  description: "Sipariş numaranız ve telefonunuzla çiçeğinizin durumunu görün.",
  // Sipariş anahtarı adreste olduğu için başka sitelere iletilmez
  referrer: "no-referrer",
};

export default async function OrderTrackingPage({ searchParams }: { searchParams: Promise<{ no?: string; anahtar?: string }> }) {
  const [{ no, anahtar }, session] = await Promise.all([searchParams, auth()]);
  const order = no ? await getCustomerOrder(no, { userId: session?.user?.id, token: anahtar }) : null;

  return (
    <div className="container-shop py-10 lg:py-14">
      {order ? (
        <>
          <h1 className="font-heading text-3xl font-semibold lg:text-4xl">Sipariş {order.orderNumber}</h1>
          <p className="mb-10 mt-2 text-lg text-muted-foreground">{order.recipientName} için</p>
          <OrderView order={order} accessToken={anahtar} />
        </>
      ) : (
        <>
          <h1 className="font-heading text-3xl font-semibold lg:text-4xl">Çiçeğiniz nerede?</h1>
          <p className="mb-8 mt-2 max-w-lg text-lg text-muted-foreground">
            Sipariş numaranız onay e-postasında yazar.
            {session?.user && <> Üye siparişlerinizi <Link href="/hesabim/siparislerim" className="text-primary underline underline-offset-4">hesabınızdan</Link> da görebilirsiniz.</>}
          </p>
          <TrackingForm defaultNumber={no} />
        </>
      )}
    </div>
  );
}
