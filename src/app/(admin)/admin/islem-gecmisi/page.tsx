import { AdminTable, PageHeader, cellClass } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { SearchBar } from "@/components/admin/search-bar";
import { requirePagePermission } from "@/lib/authz";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "İşlem geçmişi" };

const VERBS: Record<string, string> = {
  CREATE: "ekledi", UPDATE: "değiştirdi", DELETE: "sildi", TOGGLE: "açtı/kapattı", CANCEL: "iptal etti", CONFIRM: "onayladı",
  REJECT: "reddetti", EXPORT: "indirdi", REPLY: "yanıtladı", APPROVE: "yayınladı", HIDE: "yayından kaldırdı", MARK: "işaretledi", RESET: "sıfırladı", REORDER: "sıraladı", BULK: "toplu değiştirdi", UPLOAD: "yükledi",
};
const TARGETS: Record<string, string> = {
  Order: "Sipariş", Product: "Ürün", Category: "Kategori", Coupon: "Kupon", SiteSettings: "Mağaza ayarları", User: "Ekip hesabı", Banner: "Banner",
  Page: "Sayfa", BlogPost: "Blog yazısı", Addon: "Ekstra", DeliveryZone: "Teslimat bölgesi", DeliverySlot: "Teslimat saati", ContactMessage: "Mesaj",
  Review: "Yorum", HomeSection: "Ana sayfa bölümü", NavigationItem: "Menü", GiftNoteTemplate: "Kart notu önerisi", MediaAsset: "Görsel", CorporateRequest: "Kurumsal talep", NewsletterSubscriber: "E-posta listesi",
};

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string; sayfa?: string }> }) {
  await requirePagePermission("audit.view");
  const { q, sayfa } = await searchParams;
  const page = parsePage(sayfa);
  const contains = { contains: q?.trim(), mode: "insensitive" as const };
  const where = q?.trim() ? { OR: [{ adminName: contains }, { action: contains }, { targetId: contains }] } : {};
  const [logs, total] = await Promise.all([
    prisma.adminAuditLog.findMany({ where, orderBy: { createdAt: "desc" }, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE }),
    prisma.adminAuditLog.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="İşlem geçmişi" text="Panelde kimin neyi ne zaman değiştirdiği." />
      <SearchBar defaultValue={q} placeholder="Kişi adı ya da kayıt numarası" />
      <AdminTable head={["Zaman", "Kişi", "İşlem", "Ayrıntı", "IP"]} empty={logs.length === 0 && "Kayıt yok."}>
        {logs.map((log) => (
          <tr key={log.id}>
            <td className={`${cellClass} whitespace-nowrap`}>{formatDateTime(log.createdAt)}</td>
            <td className={cellClass}>{log.adminName}</td>
            <td className={cellClass}>{TARGETS[log.target] ?? log.target}, {VERBS[log.action.split("_")[0]] ?? log.action}</td>
            <td className={`${cellClass} max-w-80 break-words text-sm text-muted-foreground`}>{log.details ? JSON.stringify(log.details) : log.targetId}</td>
            <td className={`${cellClass} text-sm`}>{log.ipAddress}</td>
          </tr>
        ))}
      </AdminTable>
      <Pager page={page} total={total} params={{ q }} />
    </>
  );
}
