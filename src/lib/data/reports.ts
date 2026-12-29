import "server-only";
import { addDays, storeDayStart, storeToday } from "@/lib/commerce/dates";
import { REVENUE_FILTER } from "@/lib/commerce/status";
import { prisma } from "@/lib/prisma";

/** Ödemesi alınmış siparişlerin gün gün cirosu ve en çok satanlar. */
export async function getSalesReport(from: string, to: string) {
  const start = storeDayStart(from);
  const end = storeDayStart(addDays(to, 1));
  const length = end.getTime() - start.getTime();
  const where = { ...REVENUE_FILTER, paidAt: { gte: start, lt: end } };

  const [orders, previous, closed] = await Promise.all([
    prisma.order.findMany({ where, include: { items: true } }),
    prisma.order.aggregate({ where: { ...REVENUE_FILTER, paidAt: { gte: new Date(start.getTime() - length), lt: start } }, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: { in: ["CANCELLED", "REFUNDED"] }, createdAt: { gte: start, lt: end } } }),
  ]);

  const days = new Map<string, number>();
  for (let day = from; day <= to; day = addDays(day, 1)) days.set(day, 0);
  const products = new Map<string, { name: string; quantity: number; revenue: number }>();
  const districts = new Map<string, number>();
  for (const order of orders) {
    const day = storeToday(order.paidAt!);
    days.set(day, (days.get(day) ?? 0) + Number(order.total));
    const district = (order.addressSnapshot as { district?: string }).district ?? "Bilinmiyor";
    districts.set(district, (districts.get(district) ?? 0) + 1);
    for (const item of order.items) {
      const key = item.productId ?? item.addonId ?? item.productNameSnapshot;
      const row = products.get(key) ?? { name: item.productNameSnapshot, quantity: 0, revenue: 0 };
      row.quantity += item.quantity;
      row.revenue += Number(item.unitPrice) * item.quantity;
      products.set(key, row);
    }
  }
  const revenue = orders.reduce((sum, order) => sum + Number(order.total), 0);
  return {
    revenue,
    orderCount: orders.length,
    average: orders.length > 0 ? revenue / orders.length : 0,
    closed,
    previousRevenue: Number(previous._sum.total ?? 0),
    days: [...days].map(([day, value]) => ({ day, value })),
    products: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    districts: [...districts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8),
  };
}

