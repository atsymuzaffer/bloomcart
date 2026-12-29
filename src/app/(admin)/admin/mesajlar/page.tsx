import { MessageItem } from "@/components/admin/message-manager";
import { PageHeader } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { SearchBar } from "@/components/admin/search-bar";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Mesajlar" };

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ q?: string; sayfa?: string }> }) {
  const user = await requirePagePermission("messages.view");
  const { q, sayfa } = await searchParams;
  const page = parsePage(sayfa);
  const contains = { contains: q?.trim(), mode: "insensitive" as const };
  const where = q?.trim() ? { OR: [{ fullName: contains }, { email: contains }, { subject: contains }, { message: contains }] } : {};
  const [messages, total] = await Promise.all([
    prisma.contactMessage.findMany({ where, orderBy: [{ isRead: "asc" }, { createdAt: "desc" }], take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE }),
    prisma.contactMessage.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="Mesajlar" text="İletişim formundan ve müşteri hesaplarından gelenler. Yanıtınız e-postayla gider." />
      <SearchBar defaultValue={q} placeholder="Ad, e-posta veya mesaj içinde" />
      {messages.length === 0 ? <p className="rounded-xl border border-border bg-white py-12 text-center text-muted-foreground">Mesaj yok.</p> : (
        <ul className="space-y-4">{messages.map((message) => <MessageItem key={message.id} message={message} canReply={hasPermission(user, "messages.reply")} canDelete={hasPermission(user, "messages.delete")} />)}</ul>
      )}
      <Pager page={page} total={total} params={{ q }} />
    </>
  );
}
