import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { dayToDate, isValidDay } from "@/lib/commerce/dates";
import { ORDER_STATUS_LABELS } from "@/lib/commerce/status";

export type OrderSearch = { q?: string; durum?: string; gun?: string; sayfa?: string };

/** Sipariş listesi ve CSV dışa aktarımı aynı süzgeci kullanır. */
export function getOrderWhere({ q, durum, gun }: OrderSearch): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};
  if (durum === "talep") where.requests = { some: { status: "OPEN" } };
  else if (durum === "havale") Object.assign(where, { paymentProvider: "BANK_TRANSFER", paymentStatus: "PENDING", status: "PENDING" });
  else if (durum && durum in ORDER_STATUS_LABELS) where.status = durum as keyof typeof ORDER_STATUS_LABELS;
  if (gun && isValidDay(gun)) where.deliveryDate = dayToDate(gun);
  const text = q?.trim();
  if (text) {
    where.OR = (["orderNumber", "recipientName", "recipientPhone", "senderName", "senderPhone", "customerEmail"] as const)
      .map((key) => ({ [key]: { contains: text, mode: "insensitive" } }));
  }
  return where;
}
