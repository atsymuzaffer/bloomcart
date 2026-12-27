import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { NavigationBuilderManager } from "@/components/admin/navigation-builder-manager";
import { getSiteSettings } from "@/lib/data/settings";

export const metadata = {
  title: "Menü Yöneticisi | Florist Commerce Admin",
};
export const dynamic = "force-dynamic";

export default async function NavigationBuilderPage() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/admin/login");
  }

  const [items, categories, cmsPages, settings] = await Promise.all([
    prisma.navigationItem.findMany({
      orderBy: { order: "asc" },
    }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
    prisma.page.findMany({
      select: { id: true, title: true, slug: true },
      orderBy: { title: "asc" },
    }),
    getSiteSettings(),
  ]);

  const footerTitles = {
    FOOTER_1: settings?.footerCol1Title || "Kategoriler",
    FOOTER_2: settings?.footerCol2Title || "Müşteri Hizmetleri",
    FOOTER_3: settings?.footerCol3Title || "Kurumsal",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Menü & Navigasyon Yöneticisi</h1>
        <p className="text-muted-foreground mt-2">
          Sitenizin üst menüsündeki (Header) ve alt bilgi alanındaki (Footer) bağlantıları ile sütun başlıklarını tek ekrandan kolayca yönetin.
        </p>
      </div>

      <NavigationBuilderManager
        initialItems={items}
        categories={categories}
        cmsPages={cmsPages}
        initialFooterTitles={footerTitles}
      />
    </div>
  );
}
