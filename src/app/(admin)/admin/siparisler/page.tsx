import type { Metadata } from "next";
import Link from "next/link";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { AdminTable, PageHeader, cellClass } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { selectClass } from "@/components/shared/district-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requirePagePermission } from "@/lib/authz";
import { ORDER_STATUS_LABELS } from "@/lib/commerce/status";
import { getOrderWhere, type OrderSearch } from "@/lib/data/admin-orders";
import { formatCurrency, formatDateTime, formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Siparişler" };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<OrderSearch> }) {
  await requirePagePermission("orders.view");
  const params = await searchParams;
  const { q, durum, gun } = params;
  const page = parsePage(params.sayfa);
  const where = getOrderWhere(params);
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true, requests: { where: { status: "OPEN" } } },
      orderBy: gun ? [{ deliveryTimeSlot: "asc" }] : [{ createdAt: "desc" }],
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    }),
    prisma.order.count({ where }),
  ]);
  const query = new URLSearchParams(Object.entries({ q, durum, gun }).filter((entry): entry is [string, string] => Boolean(entry[1])));

  return (
    <>
      <PageHeader title="Siparişler" text={`${total} sipariş`}>
        <Button asChild variant="outline"><a href={`/api/admin/siparisler?${query}`} download>Excel için indir</a></Button>
      </PageHeader>
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_14rem_11rem_auto]" role="search">
        <Input name="q" defaultValue={q} aria-label="Ara" placeholder="Sipariş no, ad, telefon veya e-posta" />
        <select name="durum" defaultValue={durum ?? ""} aria-label="Durum" className={selectClass}>
          <option value="">Tüm durumlar</option>
          <option value="talep">İptal/iade talebi olanlar</option>
          <option value="havale">Havale bekleyenler</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <Input name="gun" type="date" defaultValue={gun} aria-label="Teslimat günü" />
        <Button type="submit" className="h-11">Süz</Button>
      </form>
      <AdminTable head={["Sipariş", "Alıcı", "Teslimat", "Ürünler", "Tutar", "Durum"]} empty={orders.length === 0 && "Bu ölçütlere uyan sipariş yok."}>
        {orders.map((order) => (
          <tr key={order.id} className="hover:bg-secondary/60">
            <td className={cellClass}><Link href={`/admin/siparisler/${order.id}`} className="whitespace-nowrap font-semibold text-primary underline-offset-4 hover:underline">{order.orderNumber}</Link><span className="block text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</span></td>
            <td className={cellClass}>{order.recipientName}<span className="block text-sm text-muted-foreground">{(order.addressSnapshot as { district?: string }).district}</span></td>
            <td className={cellClass}>{formatDeliveryDay(order.deliveryDate)}<span className="block text-sm text-muted-foreground">{order.deliveryTimeSlot}</span></td>
            <td className={`${cellClass} max-w-56 text-sm`}>{order.items.map((item) => `${item.quantity} ${item.productNameSnapshot}`).join(", ")}</td>
            <td className={`${cellClass} tabular-nums`}>{formatCurrency(Number(order.total))}</td>
            <td className={cellClass}><StatusBadge status={order.status} />{order.requests.length > 0 && <span className="mt-1 block text-sm font-medium text-accent">Talep var</span>}</td>
          </tr>
        ))}
      </AdminTable>
      <Pager page={page} total={total} params={{ q, durum, gun }} />
    </>
  );
}
