import { PageHeader, Panel } from "@/components/admin/page-header";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requirePagePermission } from "@/lib/authz";
import { addDays, dayToDate, isValidDay, storeToday } from "@/lib/commerce/dates";
import { getSalesReport } from "@/lib/data/reports";
import { formatCurrency, formatDate } from "@/lib/format";

export const metadata = { title: "Raporlar" };

const PRESETS = [7, 30, 90];

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  await requirePagePermission("reports.view");
  const params = await searchParams;
  const today = storeToday();
  const to = params.bit && isValidDay(params.bit) && params.bit <= today ? params.bit : today;
  let from = params.bas && isValidDay(params.bas) && params.bas <= to ? params.bas : addDays(to, -29);
  // Bir yıldan uzun aralık hem okunmaz hem veritabanını yorar
  if (from < addDays(to, -365)) from = addDays(to, -365);
  const report = await getSalesReport(from, to);
  const change = report.previousRevenue > 0 ? Math.round(((report.revenue - report.previousRevenue) / report.previousRevenue) * 100) : null;
  const stats = [
    { label: "Ciro", value: formatCurrency(report.revenue), note: change === null ? "Önceki dönemde satış yok" : `Önceki döneme göre ${change >= 0 ? "%" + change + " fazla" : "%" + -change + " az"}` },
    { label: "Ödenmiş sipariş", value: String(report.orderCount), note: `${report.closed} iptal/iade` },
    { label: "Ortalama sepet", value: formatCurrency(report.average), note: "Teslimat ücreti dahil" },
  ];
  return (
    <>
      <PageHeader title="Raporlar" text={`${formatDate(dayToDate(from))} ile ${formatDate(dayToDate(to))} arasında ödemesi alınan siparişler. İptal ve iadeler sayılmaz.`} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {PRESETS.map((days) => {
          const start = addDays(today, 1 - days);
          return <Button key={days} asChild variant={from === start && to === today ? "default" : "outline"}><a href={`?bas=${start}&bit=${today}`}>Son {days} gün</a></Button>;
        })}
        <form className="flex flex-wrap items-center gap-2"><Input type="date" name="bas" aria-label="Başlangıç" defaultValue={from} max={today} className="w-auto" /><Input type="date" name="bit" aria-label="Bitiş" defaultValue={to} max={today} className="w-auto" /><Button type="submit" variant="outline">Göster</Button></form>
      </div>
      <dl className="mb-6 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
        {stats.map((stat) => <div key={stat.label} className="bg-white p-5"><dt className="text-muted-foreground">{stat.label}</dt><dd className="text-3xl font-semibold">{stat.value}</dd><dd className="mt-1 text-sm text-muted-foreground">{stat.note}</dd></div>)}
      </dl>
      <div className="space-y-6">
        <Panel title="Günlük ciro (TL)"><RevenueChart days={report.days} /></Panel>
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Panel title="En çok kazandıranlar">
            {report.products.length === 0 ? <p className="text-muted-foreground">Bu aralıkta satış yok.</p> : (
              <table className="w-full tabular-nums"><thead className="text-sm text-muted-foreground"><tr><th className="pb-2 text-left font-normal">Ürün</th><th className="pb-2 text-right font-normal">Adet</th><th className="pb-2 text-right font-normal">Tutar</th></tr></thead>
                <tbody>{report.products.map((product) => <tr key={product.name} className="border-t border-border"><td className="py-2">{product.name}</td><td className="text-right">{product.quantity}</td><td className="text-right">{formatCurrency(product.revenue)}</td></tr>)}</tbody></table>
            )}
          </Panel>
          <Panel title="İlçeler">
            {report.districts.length === 0 ? <p className="text-muted-foreground">Bu aralıkta satış yok.</p> : <ul className="space-y-2">{report.districts.map((district) => <li key={district.name} className="flex justify-between"><span>{district.name}</span><span className="tabular-nums">{district.count} sipariş</span></li>)}</ul>}
          </Panel>
        </div>
      </div>
    </>
  );
}
