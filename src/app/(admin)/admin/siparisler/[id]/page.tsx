import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { OrderStatusSelect } from "@/components/admin/order-status-select";

export const metadata = { title: "Sipariş Detayı | Admin" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, user: true },
  });

  if (!order) notFound();

  const address = order.addressSnapshot as {
    city: string;
    district: string;
    neighborhood: string | null;
    addressLine: string;
    postalCode: string | null;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">{order.orderNumber}</h1>
          <p className="mt-1 text-muted-foreground">{formatDate(order.createdAt)}</p>
        </div>
        <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-border/60">
            <h2 className="font-heading text-lg font-semibold">Ürünler</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.productNameSnapshot} × {item.quantity}
                  </span>
                  <span className="tabular-nums">
                    {formatCurrency(Number(item.unitPrice) * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="my-4 h-px bg-border" />
            <div className="flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ara Toplam</span>
                <span className="tabular-nums">{formatCurrency(Number(order.subtotal))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Teslimat</span>
                <span className="tabular-nums">{formatCurrency(Number(order.deliveryFee))}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Toplam</span>
                <span className="tabular-nums">{formatCurrency(Number(order.total))}</span>
              </div>
            </div>
          </div>

          {order.cardMessage && (
            <div className="rounded-2xl bg-card p-5 ring-1 ring-border/60">
              <h2 className="font-heading text-lg font-semibold">Kart Mesajı</h2>
              <p className="mt-2 text-sm italic text-muted-foreground">
                &quot;{order.cardMessage}&quot;
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-border/60">
            <h2 className="font-heading text-lg font-semibold">Alıcı ve Teslimat</h2>
            <div className="mt-3 flex flex-col gap-1 text-sm">
              <p className="font-medium">{order.recipientName}</p>
              <p className="text-muted-foreground">{order.recipientPhone}</p>
              <p className="text-muted-foreground">
                {address.addressLine}
                {address.neighborhood ? `, ${address.neighborhood}` : ""}, {address.district}/
                {address.city}
              </p>
              <p className="mt-2 text-muted-foreground">
                {formatDate(order.deliveryDate)} · {order.deliveryTimeSlot}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-card p-5 ring-1 ring-border/60">
            <h2 className="font-heading text-lg font-semibold">Müşteri</h2>
            <p className="mt-3 text-sm">
              {order.user?.name ?? "Misafir sipariş"}
            </p>
            {order.user?.email && (
              <p className="text-sm text-muted-foreground">{order.user.email}</p>
            )}
          </div>

          <div className="rounded-2xl bg-card p-5 ring-1 ring-border/60">
            <h2 className="font-heading text-lg font-semibold">Ödeme</h2>
            <p className="mt-3 text-sm">
              Sağlayıcı: {order.paymentProvider}
              <br />
              Durum: {order.paymentStatus}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
