import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { OrderList } from "@/components/order/order-list";
import { EmptyState } from "@/components/shared/empty-state";
import { requireCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Siparişlerim", robots: { index: false } };

export default async function OrdersPage() {
  const { id } = await requireCustomer("/hesabim/siparislerim");
  const orders = await prisma.order.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 100, include: { items: true } });
  return (
    <AccountShell title="Siparişlerim">
      {orders.length > 0 ? <OrderList orders={orders} /> : <EmptyState title="Henüz siparişiniz yok" text="Verdiğiniz siparişler burada görünür." href="/cicekler" action="Çiçeklere bak" />}
    </AccountShell>
  );
}
