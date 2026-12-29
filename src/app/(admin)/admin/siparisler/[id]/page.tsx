import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderNotesForm, OrderStatusControls, RejectRequestForm } from "@/components/admin/order-controls";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { requirePagePermission } from "@/lib/authz";
import { ORDER_STATUS_LABELS, PAYMENT_PROVIDER_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/commerce/status";
import { hasPermission } from "@/lib/constants/permissions";
import { formatCurrency, formatDateTime, formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Sipariş" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePagePermission("orders.view");
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, user: true, statusHistory: { orderBy: { createdAt: "desc" } }, requests: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const address = order.addressSnapshot as { city?: string; district?: string; neighborhood?: string | null; addressLine?: string };
  const fullAddress = [address.neighborhood, address.addressLine, address.district, address.city].filter(Boolean).join(", ");
  const billing = order.billingInfo as { type?: string; fullName?: string; companyName?: string; taxOffice?: string; taxNumber?: string; address?: string } | null;
  const isPaid = order.paymentStatus === "PAID";
  const awaitingPayment = isPaid || order.paymentProvider === "TEST" ? null : order.paymentProvider === "BANK_TRANSFER" ? "manual" : "card";
  const row = "flex justify-between gap-4";
  const link = "text-primary underline underline-offset-4";

  return (
    <>
      <PageHeader title={order.orderNumber} text={`${formatDateTime(order.createdAt)} tarihinde verildi`}>
        <div className="flex items-center gap-3"><StatusBadge status={order.status} /><Button asChild variant="outline"><Link href={`/admin/siparisler/${order.id}/yazdir`}>Fiş ve kart yazdır</Link></Button></div>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-6">
          {order.requests.filter((request) => request.status === "OPEN").map((request) => (
            <Panel key={request.id} title={request.type === "CANCEL" ? "Müşteri iptal istiyor" : "Müşteri iade istiyor"} className="border-accent">
              <p className="mb-4 whitespace-pre-line text-lg">{request.reason}</p>
              {hasPermission(user, "orders.delete") && <><p className="mb-4 text-muted-foreground">Kabul etmek için aşağıdaki iptal düğmesini kullanın.</p><RejectRequestForm requestId={request.id} /></>}
            </Panel>
          ))}
          <Panel title="Sıradaki adım">
            {order.status === "CANCELLED" || order.status === "REFUNDED" ? <p className="text-muted-foreground">Bu sipariş kapatıldı.</p> : (
              <OrderStatusControls
                key={order.status}
                orderId={order.id}
                status={order.status}
                awaitingPayment={awaitingPayment}
                canUpdate={hasPermission(user, "orders.update_status")}
                canCancel={hasPermission(user, "orders.delete")}
                paidByCard={order.paymentProvider === "IYZICO"}
                isPaid={isPaid}
              />
            )}
          </Panel>
          <Panel title="Ürünler">
            <ul className="space-y-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4">
                  <span className="relative aspect-4/5 w-14 shrink-0 overflow-hidden rounded-md bg-mist">{item.imageSnapshot && <Image src={item.imageSnapshot} alt="" fill sizes="56px" className="object-cover" />}</span>
                  <span className="flex-1"><span className="block font-medium">{item.productNameSnapshot}</span><span className="text-muted-foreground">{item.quantity} adet{item.variantLabel && `, ${item.variantLabel}`}</span></span>
                  <span className="tabular-nums">{formatCurrency(Number(item.unitPrice) * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-1.5 border-t border-border pt-4 tabular-nums">
              <div className={row}><dt>Ara toplam</dt><dd>{formatCurrency(Number(order.subtotal))}</dd></div>
              {Number(order.discount) > 0 && <div className={row}><dt>İndirim ({order.couponCode})</dt><dd>−{formatCurrency(Number(order.discount))}</dd></div>}
              <div className={row}><dt>Teslimat</dt><dd>{formatCurrency(Number(order.deliveryFee))}</dd></div>
              <div className={`${row} text-lg font-semibold`}><dt>Toplam</dt><dd>{formatCurrency(Number(order.total))}</dd></div>
            </dl>
          </Panel>
          <Panel title="Notlar">
            {hasPermission(user, "orders.edit") ? <OrderNotesForm orderId={order.id} cardMessage={order.cardMessage ?? ""} adminNote={order.adminNote ?? ""} /> : <p className="whitespace-pre-line">{order.cardMessage || "Kart notu yok."}</p>}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Teslimat">
            <p className="text-lg font-semibold">{formatDeliveryDay(order.deliveryDate)}</p>
            <p className="tabular-nums">{order.deliveryTimeSlot}</p>
            <p className="mt-3 font-medium">{order.recipientName}</p>
            <p><a href={`tel:${order.recipientPhone}`} className={link}>{order.recipientPhone}</a></p>
            <p className="mt-1"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`} target="_blank" rel="noopener noreferrer" className={link}>{fullAddress}</a></p>
            {order.isAnonymous && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 font-medium text-amber-900">Gönderenin adı alıcıya söylenmeyecek.</p>}
            {order.ribbonColor && <p className="mt-2">Kurdele: {order.ribbonColor}</p>}
          </Panel>
          <Panel title="Gönderen">
            <p className="font-medium">{order.senderName ?? "Belirtilmedi"}{!order.userId && <span className="font-normal text-muted-foreground"> (misafir)</span>}</p>
            {order.senderPhone && <p><a href={`tel:${order.senderPhone}`} className={link}>{order.senderPhone}</a></p>}
            {order.customerEmail && <p className="break-all"><a href={`mailto:${order.customerEmail}`} className={link}>{order.customerEmail}</a></p>}
          </Panel>
          <Panel title="Ödeme ve fatura">
            <p>{PAYMENT_PROVIDER_LABELS[order.paymentProvider] ?? order.paymentProvider}</p>
            <p className="font-medium">{PAYMENT_STATUS_LABELS[order.paymentStatus]}{order.paidAt && `, ${formatDateTime(order.paidAt)}`}</p>
            {billing && (billing.type === "CORPORATE"
              ? <p className="mt-3">{billing.companyName}<br />{billing.taxOffice} {billing.taxNumber}<br />{billing.address}</p>
              : <p className="mt-3">Bireysel fatura: {billing.fullName}</p>)}
          </Panel>
          <Panel title="Geçmiş">
            <ol className="space-y-3">
              {order.statusHistory.map((entry) => (
                <li key={entry.id}><p className="font-medium">{ORDER_STATUS_LABELS[entry.status]}</p>{entry.note && <p>{entry.note}</p>}<p className="text-sm text-muted-foreground">{formatDateTime(entry.createdAt)}, {entry.updatedBy}</p></li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
