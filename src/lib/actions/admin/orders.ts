"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";
import {
  cancelOrder,
  changeOrderStatus,
  confirmManualPayment,
  type OrderActionResult,
} from "@/lib/commerce/orders";
import { getClientIp } from "@/lib/request";
import { sendEmail } from "@/lib/email";
import type { OrderStatus } from "@/generated/prisma/enums";
import type { SessionUser } from "@/types/next-auth";

const actorName = (actor: SessionUser) => actor.name ?? actor.email ?? "Yönetici";

function refresh(orderId: string) {
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/siparisler/${orderId}`);
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<OrderActionResult> {
  const actor = await requirePermission("orders.update_status");
  const result = await changeOrderStatus(orderId, status, actorName(actor), note?.trim().slice(0, 500));
  if (result.success) {
    await logAdminAction(actor, "UPDATE_ORDER_STATUS", "Order", orderId, { status });
    refresh(orderId);
  }
  return result;
}

export async function markOrderAsPaid(orderId: string): Promise<OrderActionResult> {
  const actor = await requirePermission("orders.update_status");
  const result = await confirmManualPayment(orderId, actorName(actor));
  if (result.success) {
    await logAdminAction(actor, "CONFIRM_PAYMENT", "Order", orderId);
    refresh(orderId);
  }
  return result;
}

/** İptal; ödeme alınmışsa ücret iadesiyle birlikte. */
export async function cancelOrderByStaff(
  orderId: string,
  note: string,
  manualRefund = false
): Promise<OrderActionResult> {
  const actor = await requirePermission("orders.delete");
  const result = await cancelOrder({
    orderId,
    updatedBy: actorName(actor),
    note: note.trim().slice(0, 500),
    manualRefund,
    ip: await getClientIp(),
  });
  if (result.success) {
    await prisma.orderRequest.updateMany({
      where: { orderId, status: "OPEN" },
      data: { status: "APPROVED", reply: note.trim() || null, resolvedAt: new Date() },
    });
    await logAdminAction(actor, "CANCEL_ORDER", "Order", orderId, { note, manualRefund });
  }
  refresh(orderId);
  return result;
}

export async function rejectOrderRequest(requestId: string, reply: string): Promise<OrderActionResult> {
  const actor = await requirePermission("orders.delete");
  const text = reply.trim().slice(0, 1000);
  if (text.length < 5) return { success: false, error: "Müşteriye gönderilecek açıklamayı yazın." };

  const { count } = await prisma.orderRequest.updateMany({
    where: { id: requestId, status: "OPEN" },
    data: { status: "REJECTED", reply: text, resolvedAt: new Date() },
  });
  if (count === 0) return { success: false, error: "Talep zaten yanıtlanmış." };
  const request = await prisma.orderRequest.findUniqueOrThrow({ where: { id: requestId }, include: { order: true } });
  if (request.order.customerEmail) {
    await sendEmail({
      to: request.order.customerEmail,
      subject: `İptal/iade talebiniz hakkında (${request.order.orderNumber})`,
      heading: "Talebinizi inceledik",
      paragraphs: ["Siparişiniz için ilettiğiniz iptal/iade talebini onaylayamadık.", text],
    });
  }
  await logAdminAction(actor, "REJECT_ORDER_REQUEST", "Order", request.orderId, { reply: text });
  refresh(request.orderId);
  return { success: true };
}

export async function updateOrderNotes(
  orderId: string,
  data: { adminNote: string; cardMessage: string }
): Promise<OrderActionResult> {
  const actor = await requirePermission("orders.edit");
  await prisma.order.update({
    where: { id: orderId },
    data: {
      adminNote: data.adminNote.trim().slice(0, 2000) || null,
      cardMessage: data.cardMessage.trim().slice(0, 300) || null,
    },
  });
  await logAdminAction(actor, "UPDATE_ORDER_NOTES", "Order", orderId);
  refresh(orderId);
  return { success: true };
}
