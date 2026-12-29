import { AdminTable, PageHeader, cellClass } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { Button } from "@/components/ui/button";
import { requirePagePermission } from "@/lib/authz";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "E-posta listesi" };

export default async function NewsletterPage({ searchParams }: { searchParams: Promise<{ sayfa?: string }> }) {
  await requirePagePermission("marketing.view");
  const page = parsePage((await searchParams).sayfa);
  const [subscribers, total, active] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE }),
    prisma.newsletterSubscriber.count(),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
  ]);
  return (
    <>
      <PageHeader title="E-posta listesi" text={`${active} kişi kampanya e-postası almayı kabul etti. İndirilen dosyadaki ayrılma bağlantısını gönderdiğiniz her e-postaya ekleyin.`}>
        {active > 0 && <Button asChild variant="outline"><a href="/api/admin/bulten" download>Listeyi indir</a></Button>}
      </PageHeader>
      <AdminTable head={["E-posta", "Onay zamanı", "Durum"]} empty={subscribers.length === 0 && "Listeye henüz katılan yok."}>
        {subscribers.map((subscriber) => (
          <tr key={subscriber.id}><td className={cellClass}>{subscriber.email}</td><td className={cellClass}>{formatDateTime(subscriber.consentAt)}</td><td className={cellClass}>{subscriber.unsubscribedAt ? `Ayrıldı, ${formatDateTime(subscriber.unsubscribedAt)}` : "Listede"}</td></tr>
        ))}
      </AdminTable>
      <Pager page={page} total={total} params={{}} />
    </>
  );
}
