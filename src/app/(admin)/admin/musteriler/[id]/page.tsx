import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTable, PageHeader, Panel, cellClass } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { formatCurrency, formatDate, formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Müşteri" };

export default async function AdminCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePagePermission("customers.view");
  const { id } = await params;
  const customer = await prisma.user.findUnique({ where: { id, role: "CUSTOMER" }, include: { orders: { orderBy: { createdAt: "desc" }, take: 100 }, addresses: true } });
  if (!customer) notFound();
  const canOpenOrders = hasPermission(user, "orders.view");
  return (
    <>
      <PageHeader title={customer.name ?? customer.email} text={`${formatDate(customer.createdAt)} tarihinden beri üye`} />
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Panel title="İletişim">
            <p><a href={`mailto:${customer.email}`} className="text-primary underline underline-offset-4">{customer.email}</a>{customer.emailVerified ? "" : " (doğrulanmadı)"}</p>
            {customer.phone && <p><a href={`tel:${customer.phone}`} className="text-primary underline underline-offset-4">{customer.phone}</a></p>}
            <p className="mt-2 text-muted-foreground">{customer.marketingConsent ? "Kampanya e-postası almayı kabul etti." : "Kampanya e-postası istemiyor."}</p>
          </Panel>
          <Panel title="Adresler">
            {customer.addresses.length === 0 ? <p className="text-muted-foreground">Kayıtlı adres yok.</p> : <ul className="space-y-2">{customer.addresses.map((address) => <li key={address.id}><strong className="font-medium">{address.title}:</strong> {address.fullName}, {address.addressLine}, {address.district}</li>)}</ul>}
          </Panel>
        </div>
        {canOpenOrders && (
          <AdminTable head={["Sipariş", "Alıcı", "Teslimat", "Tutar", "Durum"]} empty={customer.orders.length === 0 && "Henüz sipariş vermedi."}>
            {customer.orders.map((order) => (
              <tr key={order.id}>
                <td className={cellClass}><Link href={`/admin/siparisler/${order.id}`} className="whitespace-nowrap font-semibold text-primary underline-offset-4 hover:underline">{order.orderNumber}</Link></td>
                <td className={cellClass}>{order.recipientName}</td><td className={cellClass}>{formatDeliveryDay(order.deliveryDate)}</td>
                <td className={`${cellClass} tabular-nums`}>{formatCurrency(Number(order.total))}</td><td className={cellClass}><StatusBadge status={order.status} /></td>
              </tr>
            ))}
          </AdminTable>
        )}
      </div>
    </>
  );
}
