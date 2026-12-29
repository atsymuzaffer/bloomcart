import type { NextRequest } from "next/server";
import { getStaff } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";
import { dateToDay, storeToday } from "@/lib/commerce/dates";
import { ORDER_STATUS_LABELS, PAYMENT_PROVIDER_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/commerce/status";
import { hasPermission } from "@/lib/constants/permissions";
import { toCsv } from "@/lib/csv";
import { getOrderWhere } from "@/lib/data/admin-orders";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const user = await getStaff();
  if (!user || !hasPermission(user, "orders.view")) return new Response("Yetkiniz yok.", { status: 403 });

  const orders = await prisma.order.findMany({
    where: getOrderWhere(Object.fromEntries(request.nextUrl.searchParams)),
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 10_000,
  });
  await logAdminAction(user, "EXPORT_ORDERS", "Order", null, { count: orders.length });

  const csv = toCsv(
    ["Sipariş no", "Sipariş günü", "Teslimat günü", "Saat", "Alıcı", "Alıcı telefonu", "İlçe", "Adres", "Gönderen", "Gönderen telefonu", "E-posta", "Ürünler", "Ara toplam", "İndirim", "Teslimat", "Toplam", "Durum", "Ödeme", "Ödeme durumu"],
    orders.map((order) => {
      const address = order.addressSnapshot as { district?: string; neighborhood?: string | null; addressLine?: string };
      const money = (value: unknown) => Number(value).toFixed(2).replace(".", ",");
      return [
        order.orderNumber, storeToday(order.createdAt), dateToDay(order.deliveryDate), order.deliveryTimeSlot,
        order.recipientName, order.recipientPhone, address.district, [address.neighborhood, address.addressLine].filter(Boolean).join(", "),
        order.senderName, order.senderPhone, order.customerEmail,
        order.items.map((item) => `${item.quantity} x ${item.productNameSnapshot}${item.variantLabel ? ` (${item.variantLabel})` : ""}`).join(" + "),
        money(order.subtotal), money(order.discount), money(order.deliveryFee), money(order.total),
        ORDER_STATUS_LABELS[order.status], PAYMENT_PROVIDER_LABELS[order.paymentProvider] ?? order.paymentProvider, PAYMENT_STATUS_LABELS[order.paymentStatus],
      ];
    })
  );
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="siparisler-${storeToday()}.csv"`, "Cache-Control": "no-store" },
  });
}
