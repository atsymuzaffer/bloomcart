import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CaretRight } from "@phosphor-icons/react/ssr";
import { PageHeader, Panel } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { getStaff } from "@/lib/authz";
import { addDays, dayToDate, storeToday } from "@/lib/commerce/dates";
import { hasPermission } from "@/lib/constants/permissions";
import { getSalesReport } from "@/lib/data/reports";
import { getSetupProblems } from "@/lib/data/setup-checklist";
import { formatCurrency, formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bugün" };

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ yetki?: string }> }) {
  const [user, { yetki }] = await Promise.all([getStaff(), searchParams]);
  if (!user) redirect("/admin/login");
  const can = (permission: string) => hasPermission(user, permission);
  const today = storeToday();
  const tomorrow = addDays(today, 1);
  const ordersFor = (day: string) => prisma.order.findMany({
    where: { deliveryDate: dayToDate(day), status: { notIn: ["CANCELLED", "REFUNDED", "PENDING"] } },
    include: { items: true },
    orderBy: { deliveryTimeSlot: "asc" },
  });

  const [deliveries, next, waiting, requests, report, lowStock, setup] = await Promise.all([
    can("orders.view") ? ordersFor(today) : null,
    can("orders.view") ? ordersFor(tomorrow) : null,
    can("orders.view") ? prisma.order.count({ where: { paymentProvider: "BANK_TRANSFER", paymentStatus: "PENDING", status: "PENDING" } }) : 0,
    can("orders.view") ? prisma.orderRequest.count({ where: { status: "OPEN" } }) : 0,
    can("reports.view") ? getSalesReport(addDays(today, -6), today) : null,
    can("products.view") ? prisma.productVariant.findMany({ where: { stock: { lt: 5 }, product: { isActive: true } }, include: { product: true }, orderBy: { stock: "asc" }, take: 8 }) : null,
    can("settings.view") ? getSetupProblems() : [],
  ]);
  const undelivered = deliveries?.filter((order) => order.status !== "DELIVERED").length ?? 0;
  const link = "font-medium text-primary underline underline-offset-4";

  return (
    <>
      <PageHeader title={formatDeliveryDay(dayToDate(today))} text={deliveries ? (undelivered > 0 ? `Teslim edilecek ${undelivered} sipariş var.` : "Teslim edilmeyi bekleyen sipariş yok.") : undefined} />
      {yetki && <p role="alert" className="mb-6 rounded-xl border border-warning bg-amber-50 px-5 py-4">O sayfayı açma yetkiniz yok. Gerekiyorsa yöneticinizden isteyin.</p>}

      <div className="space-y-6">
        {setup.length > 0 && (
          <Panel title="Yayına çıkmadan önce" className="border-warning">
            <ul className="divide-y divide-border">
              {setup.map((item) => (
                <li key={item.label} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div><p className="font-medium">{item.label}</p><p className="text-muted-foreground">{item.detail}</p></div>
                  {item.href && <Link href={item.href} className={`${link} shrink-0`}>Düzelt</Link>}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {(waiting > 0 || requests > 0) && (
          <div className="flex flex-wrap gap-3">
            {requests > 0 && <Attention href="/admin/siparisler?durum=talep" text={`${requests} iptal/iade talebi yanıt bekliyor`} />}
            {waiting > 0 && <Attention href="/admin/siparisler?durum=havale" text={`${waiting} havale ödemesi onay bekliyor`} />}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          {deliveries && next && (
            <Panel title="Bugünün teslimatları" action={<Link href={`/admin/siparisler?gun=${today}`} className={link}>Listeyi aç</Link>}>
              {deliveries.length === 0 ? <p className="text-muted-foreground">Bugün teslimat yok.</p> : (
                <ul className="divide-y divide-border">
                  {deliveries.map((order) => (
                    <li key={order.id}>
                      <Link href={`/admin/siparisler/${order.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 hover:bg-secondary sm:grid-cols-[7rem_1fr_auto]">
                        <span className="col-span-2 font-medium tabular-nums sm:col-span-1">{order.deliveryTimeSlot}</span>
                        <span className="min-w-0"><span className="block truncate font-medium">{order.recipientName}</span><span className="block truncate text-sm text-muted-foreground">{order.items.map((item) => `${item.quantity} ${item.productNameSnapshot}`).join(", ")}</span></span>
                        <StatusBadge status={order.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 border-t border-border pt-4 text-muted-foreground">Yarın için {next.length > 0 ? <Link href={`/admin/siparisler?gun=${tomorrow}`} className={link}>{next.length} sipariş</Link> : "henüz sipariş yok"}.</p>
            </Panel>
          )}
          <div className="space-y-6">
            {report && (
              <Panel title="Son 7 gün" action={<Link href="/admin/raporlar" className={link}>Rapor</Link>}>
                <p className="text-3xl font-semibold tabular-nums">{formatCurrency(report.revenue)}</p>
                <p className="mt-1 text-muted-foreground">{report.orderCount} ödenmiş sipariş{report.orderCount > 0 && `, ortalama ${formatCurrency(report.average)}`}</p>
              </Panel>
            )}
            {lowStock && (
              <Panel title="Azalan stok" action={<Link href="/admin/stok" className={link}>Stok</Link>}>
                {lowStock.length === 0 ? <p className="text-muted-foreground">Tüm ürünlerde en az 5 adet var.</p> : (
                  <ul className="space-y-2">
                    {lowStock.map((variant) => (
                      <li key={variant.id} className="flex justify-between gap-3"><Link href={`/admin/urunler/${variant.productId}`} className="truncate underline-offset-4 hover:underline">{variant.product.name}{variant.label && `, ${variant.label}`}</Link><span className={variant.stock === 0 ? "font-semibold text-destructive" : "tabular-nums"}>{variant.stock === 0 ? "Tükendi" : variant.stock}</span></li>
                    ))}
                  </ul>
                )}
              </Panel>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Attention({ href, text }: { href: string; text: string }) {
  return <Link href={href} className="flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-medium text-white hover:opacity-90">{text}<CaretRight className="size-4" weight="bold" /></Link>;
}
