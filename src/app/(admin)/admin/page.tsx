import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import {
  CurrencyCircleDollar,
  Package,
  WarningCircle,
  Truck,
  ArrowSquareOut,
  CalendarCheck,
  TrendUp,
} from "@phosphor-icons/react/ssr";

export const metadata = { title: "Genel Bakış & Panel | Florist Commerce Admin" };
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Ödeme Bekleniyor", color: "bg-amber-50 text-amber-700 border-amber-200" },
  CONFIRMED: { label: "Onaylandı", color: "bg-blue-50 text-blue-700 border-blue-200" },
  PREPARING: { label: "Hazırlanıyor", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  OUT_FOR_DELIVERY: { label: "Kuryede / Teslimatta", color: "bg-purple-50 text-purple-700 border-purple-200" },
  DELIVERED: { label: "Teslim Edildi", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  CANCELLED: { label: "İptal Edildi", color: "bg-rose-50 text-rose-700 border-rose-200" },
  REFUNDED: { label: "İade Edildi", color: "bg-slate-100 text-slate-700 border-slate-200" },
};

export default async function AdminDashboardPage() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 7);

  const [
    todayOrders,
    weekRevenueResult,
    pendingCount,
    lowStockVariants,
    todayDeliveries,
  ] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfWeek } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED"] } } }),
    prisma.productVariant.findMany({
      where: { stock: { lt: 5 } },
      include: { product: true },
      take: 6,
      orderBy: { stock: "asc" },
    }),
    prisma.order.findMany({
      where: { deliveryDate: { gte: startOfToday, lte: endOfToday } },
      include: { items: true },
      orderBy: { deliveryTimeSlot: "asc" },
      take: 6,
    }),
  ]);

  const stats = [
    {
      label: "Bugünkü Siparişler",
      value: `${todayOrders} Sipariş`,
      sub: "Bugün verilen sipariş sayısı",
      icon: Package,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      label: "Haftalık Ciro (Son 7 Gün)",
      value: formatCurrency(Number(weekRevenueResult._sum.total ?? 0)),
      sub: "Tamamlanan toplam satış",
      icon: CurrencyCircleDollar,
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      label: "Bekleyen / Hazırlanacak",
      value: `${pendingCount} Sipariş`,
      sub: "İşlem bekleyen siparişler",
      icon: Truck,
      color: "bg-purple-50 text-purple-700 border-purple-200",
    },
    {
      label: "Düşük Stok Uyarısı",
      value: `${lowStockVariants.length} Çeşit`,
      sub: "Stoğu 5'in altındaki ürünler",
      icon: WarningCircle,
      color: "bg-amber-50 text-amber-700 border-amber-200",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Yönetim & Genel Bakış</h1>
        <p className="mt-1 text-xs text-muted-foreground">Mağaza satış performansı, kurye teslimatları ve kritik stok durumları.</p>
      </div>

      {/* 4 Ana Metrik Kartı */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">{stat.label}</span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${stat.color}`}>
                <stat.icon className="h-5 w-5" weight="bold" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900 tabular-nums">{stat.value}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 2'li Detay Tabloları */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bugün Teslim Edilecekler */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-emerald-700" weight="bold" />
                <h2 className="font-bold text-sm text-slate-900">Bugün Teslim Edilecek Siparişler ({todayDeliveries.length})</h2>
              </div>
              <Link href="/admin/siparisler" className="text-xs font-bold text-emerald-700 hover:underline">
                Tümünü Gör ↗
              </Link>
            </div>

            {todayDeliveries.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Bugün için teslim edilecek sipariş bulunmuyor.
              </div>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {todayDeliveries.map((order) => {
                  const statusInfo = STATUS_LABELS[order.status] || { label: order.status, color: "bg-slate-100 text-slate-700" };
                  return (
                    <div key={order.id} className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors rounded-xl px-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/siparisler/${order.id}`} className="font-bold text-xs text-slate-900 hover:text-emerald-700 font-mono">
                            #{order.orderNumber}
                          </Link>
                          <span className="text-xs font-semibold text-slate-700 truncate">• {order.recipientName}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Saat: <span className="font-bold text-slate-700">{order.deliveryTimeSlot}</span> • {order.items.length} Ürün
                        </div>
                      </div>

                      <span className={`inline-flex items-center text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Düşük Stok Uyarısı */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <WarningCircle className="h-5 w-5 text-amber-600" weight="bold" />
                <h2 className="font-bold text-sm text-slate-900">Kritik Stok Uyarısı ({lowStockVariants.length})</h2>
              </div>
              <Link href="/admin/urunler" className="text-xs font-bold text-emerald-700 hover:underline">
                Ürünleri Yönet ↗
              </Link>
            </div>

            {lowStockVariants.length === 0 ? (
              <div className="py-12 text-center text-emerald-700 text-xs font-semibold">
                ✓ Tüm ürünlerin stok seviyesi yeterli düzeyde.
              </div>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {lowStockVariants.map((variant) => (
                  <div key={variant.id} className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors rounded-xl px-2">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/urunler/${variant.productId}`}
                        className="text-xs font-bold text-slate-900 hover:text-emerald-700 truncate block max-w-[260px]"
                      >
                        {variant.product.name}
                      </Link>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Boyut / Varyant: <span className="font-semibold text-slate-700">{variant.label ?? variant.size}</span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center text-[11px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${
                        variant.stock === 0
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {variant.stock === 0 ? "Tükendi" : `${variant.stock} Adet Kaldı`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
