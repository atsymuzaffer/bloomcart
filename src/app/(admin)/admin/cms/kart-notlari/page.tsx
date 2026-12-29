import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { GiftNotesManager } from "@/components/admin/gift-notes-manager";

export const metadata = { title: "Kart notu önerileri" };

export default async function AdminGiftNotesPage() {
  await requirePagePermission("cms.view");
  const templates = await prisma.giftNoteTemplate.findMany({
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });

  return (
    <div>
      <PageHeader title="Kart notu önerileri" text="Müşterinin ödeme sayfasında seçebileceği hazır notlar." />

      <GiftNotesManager initialTemplates={templates} />
    </div>
  );
}
