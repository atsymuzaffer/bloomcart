import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, ShoppingBag, Coins, MagnifyingGlass } from "@phosphor-icons/react/ssr";

export const metadata = { title: "Müşteriler | Admin" };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const whereClause: any = { role: "CUSTOMER" };
  if (q) {
    whereClause.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
    ];
  }

  const customers = await prisma.user.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      orders: {
        select: { total: true, status: true },
      },
      _count: { select: { orders: true } },
    },
  });

  const activeCustomerCount = customers.filter((c) => c._count.orders > 0).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Başlık */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Müşteri Listesi</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Kayıtlı müşterilerin sipariş geçmişini ve toplam harcamalarını inceleyin.
          </p>
        </div>
      </div>

      {/* İstatistikler */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4.5 border border-slate-200 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Toplam Kayıtlı Müşteri</p>
            <p className="font-heading text-lg font-bold text-slate-900 mt-0.5">
              {customers.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4.5 border border-slate-200 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Aktif Siparişi Olanlar</p>
            <p className="font-heading text-lg font-bold text-slate-900 mt-0.5">
              {activeCustomerCount}
            </p>
          </div>
        </div>
      </div>

      {/* Arama */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <form method="GET" action="/admin/musteriler" className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="İsim, e-posta veya telefon ile ara..."
            className="w-full pl-10 pr-4 rounded-2xl text-xs h-10 border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </form>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-2xl">
          Toplam {customers.length} Müşteri
        </span>
      </div>

      {/* Tablo */}
      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pl-4">Müşteri</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">E-posta</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Telefon</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Kayıt Tarihi</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Sipariş Sayısı</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Toplam Harcama</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => {
              const totalSpent = customer.orders
                .filter((o) => o.status !== "CANCELLED" && o.status !== "REFUNDED")
                .reduce((sum, o) => sum + Number(o.total), 0);
              const initials = (customer.name || customer.email || "M")
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              return (
                <TableRow key={customer.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-900 truncate">
                          {customer.name ?? "İsimsiz Müşteri"}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">ID: #{customer.id.slice(-6)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 font-mono">
                    {customer.email}
                  </TableCell>
                  <TableCell className="text-xs text-slate-700 font-semibold font-mono">
                    {customer.phone ?? "—"}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDate(customer.createdAt)}
                  </TableCell>
                  <TableCell>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {customer._count.orders} Sipariş
                    </span>
                  </TableCell>
                  <TableCell className="text-xs font-black font-mono text-emerald-700">
                    {formatCurrency(totalSpent)}
                  </TableCell>
                  <TableCell className="py-3 pr-4 text-right">
                    <a
                      href={`/admin/siparisler?q=${encodeURIComponent(customer.email || "")}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs transition-colors"
                    >
                      <span>Siparişleri Gör</span>
                      <span>→</span>
                    </a>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {customers.length === 0 && (
          <div className="p-12 text-center text-xs text-muted-foreground">
            Kayıtlı müşteri bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
}
