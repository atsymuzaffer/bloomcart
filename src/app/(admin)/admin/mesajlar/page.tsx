import { prisma } from "@/lib/prisma";
import { MessageManager } from "@/components/admin/message-manager";

export const metadata = { title: "İletişim Mesajları | Admin Paneli" };
export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Gelen İletişim Mesajları</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sitedeki iletişim formundan gönderilen müşteri talep, soru ve önerilerini buradan anlık olarak arayabilir ve yönetebilirsiniz.
        </p>
      </div>

      <MessageManager initialMessages={messages} />
    </div>
  );
}
