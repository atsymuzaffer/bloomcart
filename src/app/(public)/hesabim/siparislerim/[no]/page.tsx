import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountShell } from "@/components/account/account-shell";
import { OrderView } from "@/components/order/order-view";
import { requireCustomer } from "@/lib/customer";
import { getCustomerOrder } from "@/lib/data/orders";

export const metadata: Metadata = { title: "Sipariş", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const user = await requireCustomer(`/hesabim/siparislerim/${no}`);
  const order = await getCustomerOrder(no, { userId: user.id });
  if (!order) notFound();
  return <AccountShell title={`${order.recipientName} için`} text={`Sipariş ${order.orderNumber}`}><OrderView order={order} /></AccountShell>;
}
