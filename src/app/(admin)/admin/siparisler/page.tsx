import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { OrderExportButton } from "@/components/admin/order-export-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Package,
  Coins,
  CheckCircle,
  ClockCountdown,
  MagnifyingGlass,
} from "@phosphor-icons/react/ssr";

export const metadata = { title: "Siparişler | Admin" };

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Ödeme Bekleniyor",
  CONFIRMED: "Onaylandı",
  PREPARING: "Hazırlanıyor",
  OUT_FOR_DELIVERY: "Teslimatta",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
  REFUNDED: "İade Edildi",
};

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "outline",
  CONFIRMED: "secondary",
  PREPARING: "secondary",
  OUT_FOR_DELIVERY: "default",
  DELIVERED: "default",
  CANCELLED: "destructive",
  REFUNDED: "destructive",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;

  const whereClause: any = {};
  if (status) {
    whereClause.status = status;
  }
  if (q) {
    whereClause.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { recipientName: { contains: q, mode: "insensitive" } },
      { recipientPhone: { contains: q, mode: "insensitive" } },
    ];
  }

  const [orders, allOrders] = await Promise.all([
    prisma.order.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { items: true },
    }),
    prisma.order.findMany({
      select: { total: true, status: true },
    }),
  ]);

  const totalRevenue = allOrders
    .filter((o) => o.status !== "CANCELLED" && o.status !== "REFUNDED")
    .reduce((sum, o) => sum + Number(o.total), 0);
  const deliveredCount = allOrders.filter((o) => o.status === "DELIVERED").length;
  const pendingCount = allOrders.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED" || o.status === "PREPARING"
  ).length;

  const exportData = orders.map((o) => {
    const addr = o.addressSnapshot as any;
    return {
      orderNumber: o.orderNumber,
      recipientName: o.recipientName,
      recipientPhone: o.recipientPhone,
      city: addr?.city || "",
      district: addr?.district || "",
      total: Number(o.total),
      status: STATUS_LABELS[o.status] || o.status,
      createdAt: formatDate(o.createdAt),
      deliveryDate: formatDate(o.deliveryDate),
      itemCount: o.items.length,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Başlık ve Butonlar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Sipariş Yönetimi</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Tüm müşteri siparişlerini takip edin, durumlarını güncelleyin ve raporlayın.
          </p>
        </div>
        <OrderExportButton orders={exportData} />
      </div>

      {/* İstatistik Kartları */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4.5 border border-slate-200 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Toplam Ciro</p>
            <p className="font-heading text-lg font-bold text-slate-900 mt-0.5">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4.5 border border-slate-200 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Toplam Sipariş</p>
            <p className="font-heading text-lg font-bold text-slate-900 mt-0.5">
              {allOrders.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4.5 border border-slate-200 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <ClockCountdown className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">İşlemdeki Siparişler</p>
            <p className="font-heading text-lg font-bold text-slate-900 mt-0.5">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4.5 border border-slate-200 shadow-2xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Teslim Edilenler</p>
            <p className="font-heading text-lg font-bold text-slate-900 mt-0.5">
              {deliveredCount}
            </p>
          </div>
        </div>
      </div>

      {/* Arama & Durum Filtreleri */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <form method="GET" action="/admin/siparisler" className="relative flex-1 max-w-md">
          {status && <input type="hidden" name="status" value={status} />}
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Sipariş no, alıcı veya tel ile ara..."
            className="w-full pl-10 pr-4 rounded-2xl text-xs h-10 border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </form>

        <div className="flex flex-wrap gap-1.5 overflow-x-auto">
          <Link
            href="/admin/siparisler"
            className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition-all ${
              !status
                ? "bg-slate-900 text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tümü ({allOrders.length})
          </Link>
          {Object.entries(STATUS_LABELS).map(([key, label]) => {
            const count = allOrders.filter((o) => o.status === key).length;
            return (
              <Link
                key={key}
                href={`/admin/siparisler?status=${key}${q ? `&q=${q}` : ""}`}
                className={`rounded-2xl px-3 py-2 text-xs font-bold transition-all ${
                  status === key
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {label} ({count})
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tablo */}
      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pl-4">Sipariş No & Tarih</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Alıcı Bilgileri</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Teslimat Bilgisi</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">İçerik</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Tutar</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                <TableCell className="py-3 pl-4">
                  <Link
                    href={`/admin/siparisler/${order.id}`}
                    className="font-bold text-xs text-emerald-800 hover:text-emerald-900 font-mono block"
                  >
                    #{order.orderNumber}
                  </Link>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {formatDate(order.createdAt)}
                  </p>
                </TableCell>
                <TableCell>
                  <p className="font-bold text-xs text-slate-900">{order.recipientName}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{order.recipientPhone}</p>
                </TableCell>
                <TableCell>
                  <p className="text-xs font-semibold text-slate-800">
                    {formatDate(order.deliveryDate)}
                  </p>
                  <p className="text-[11px] text-slate-500">{order.deliveryTimeSlot}</p>
                </TableCell>
                <TableCell className="text-xs text-slate-700 font-medium">
                  <span className="bg-slate-100 px-2 py-0.5 rounded-lg text-[11px] font-semibold">
                    {order.items.length} Ürün
                  </span>
                </TableCell>
                <TableCell className="text-xs font-black font-mono text-slate-900">
                  {formatCurrency(Number(order.total))}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center text-[10px] font-black px-2.5 py-1 rounded-full border ${
                      order.status === "DELIVERED"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : order.status === "OUT_FOR_DELIVERY"
                        ? "bg-purple-50 text-purple-700 border-purple-200"
                        : order.status === "PREPARING"
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                        : order.status === "CONFIRMED"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : order.status === "CANCELLED" || order.status === "REFUNDED"
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </TableCell>
                <TableCell className="py-3 pr-4 text-right">
                  <Link
                    href={`/admin/siparisler/${order.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs transition-colors"
                  >
                    <span>Yönet & Detay</span>
                    <span>→</span>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {orders.length === 0 && (
          <div className="p-12 text-center text-xs text-muted-foreground">
            Arama kriterlerine uygun sipariş bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
}
