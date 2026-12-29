import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { NavigationBuilderManager } from "@/components/admin/navigation-builder-manager";
import { getPublicSiteSettings } from "@/lib/data/settings";

export const metadata = { title: "Menüler" };
export default async function NavigationBuilderPage() {
  await requirePagePermission("menus.view");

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
    getPublicSiteSettings(),
  ]);

  const footerTitles = {
    FOOTER_1: settings.footerCol1Title || "Kategoriler",
    FOOTER_2: settings.footerCol2Title || "Müşteri Hizmetleri",
    FOOTER_3: settings.footerCol3Title || "Kurumsal",
  };

  return (
    <div>
      <PageHeader title="Menüler" text="Üst menü ve alt bilgi bağlantıları." />

      <NavigationBuilderManager
        initialItems={items}
        categories={categories}
        cmsPages={cmsPages}
        initialFooterTitles={footerTitles}
      />
    </div>
  );
}
