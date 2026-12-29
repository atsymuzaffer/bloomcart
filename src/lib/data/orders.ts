import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const orderInclude = {
  items: true,
  statusHistory: { orderBy: { createdAt: "asc" } },
  requests: { orderBy: { createdAt: "desc" } },
} satisfies Prisma.OrderInclude;

export type CustomerOrder = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

/** Siparişi yalnızca sahibine ya da sipariş bağlantısının anahtarını taşıyana döner. */
export async function getCustomerOrder(orderNumber: string, access: { userId?: string; token?: string }) {
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: orderInclude });
  if (!order) return null;
  const isOwner = Boolean(access.userId && order.userId === access.userId);
  const hasToken = Boolean(access.token && order.orderAccessToken === access.token);
  return isOwner || hasToken ? order : null;
}
