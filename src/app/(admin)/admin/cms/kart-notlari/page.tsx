import { prisma } from "@/lib/prisma";
import { GiftNotesManager } from "@/components/admin/gift-notes-manager";

export const metadata = { title: "Hazır Hediye Kart Notları | CMS" };

export default async function AdminGiftNotesPage() {
  const templates = await prisma.giftNoteTemplate.findMany({
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Hazır Hediye Kartı Notları</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Müşterilerin checkout sırasında ve sipariş sonrası 15 dakika içinde hızlıca seçebileceği hazır çiçek mesajı şablonlarını buradan yönetebilirsiniz.
        </p>
      </div>

      <GiftNotesManager initialTemplates={templates} />
    </div>
  );
}
