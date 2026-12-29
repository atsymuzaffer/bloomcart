import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { CMSPageManager } from "@/components/admin/cms-page-manager";

export const metadata = { title: "Sayfalar" };
export default async function AdminPagesPage() {
  await requirePagePermission("cms.view");

  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Sayfalar" text="Yasal metinleri değiştirmek için aynı adresle sayfa açın (örneğin gizlilik-politikasi)." />

      <CMSPageManager initialPages={pages} />
    </div>
  );
}
