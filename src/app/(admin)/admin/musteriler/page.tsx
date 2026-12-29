import Link from "next/link";
import { AdminTable, PageHeader, cellClass } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { SearchBar } from "@/components/admin/search-bar";
import type { Prisma } from "@/generated/prisma/client";
import { requirePagePermission } from "@/lib/authz";
import { REVENUE_FILTER } from "@/lib/commerce/status";
import { formatCurrency, formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Müşteriler" };

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; sayfa?: string }> }) {
  await requirePagePermission("customers.view");
  const { q, sayfa } = await searchParams;
  const page = parsePage(sayfa);
  const contains = { contains: q?.trim(), mode: "insensitive" as const };
  const where: Prisma.UserWhereInput = { role: "CUSTOMER", ...(q?.trim() ? { OR: [{ name: contains }, { email: contains }, { phone: contains }] } : {}) };
  const [customers, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE }),
    prisma.user.count({ where }),
  ]);
  const spending = await prisma.order.groupBy({ by: ["userId"], where: { ...REVENUE_FILTER, userId: { in: customers.map((c) => c.id) } }, _sum: { total: true }, _count: true });
  const byUser = new Map(spending.map((row) => [row.userId, row]));
  return (
    <>
      <PageHeader title="Müşteriler" text={`${total} üye`} />
      <SearchBar defaultValue={q} placeholder="Ad, e-posta veya telefon" />
      <AdminTable head={["Müşteri", "Telefon", "Üyelik", "Ödenmiş sipariş", "Toplam harcama"]} empty={customers.length === 0 && "Müşteri bulunamadı."}>
        {customers.map((customer) => (
          <tr key={customer.id} className="hover:bg-secondary/60">
            <td className={cellClass}><Link href={`/admin/musteriler/${customer.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">{customer.name ?? "Adsız"}</Link><span className="block text-sm text-muted-foreground">{customer.email}</span></td>
            <td className={cellClass}>{customer.phone}</td>
            <td className={cellClass}>{formatDate(customer.createdAt)}</td>
            <td className={`${cellClass} tabular-nums`}>{byUser.get(customer.id)?._count ?? 0}</td>
            <td className={`${cellClass} tabular-nums`}>{formatCurrency(Number(byUser.get(customer.id)?._sum.total ?? 0))}</td>
          </tr>
        ))}
      </AdminTable>
      <Pager page={page} total={total} params={{ q }} />
    </>
  );
}
