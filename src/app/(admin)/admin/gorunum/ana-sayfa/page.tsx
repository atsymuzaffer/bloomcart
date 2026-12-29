import { HomeBuilderManager } from "@/components/admin/home-builder-manager";
import { PageHeader } from "@/components/admin/page-header";
import { requirePagePermission } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Ana sayfa" };

export default async function HomeBuilderPage() {
  await requirePagePermission("menus.view");
  const sections = await prisma.homeSection.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="Ana sayfa" text="Bölümlerin sırasını, başlığını ve görünürlüğünü ayarlayın." />
      <HomeBuilderManager sections={sections.map(({ id, type, title, subtitle, image, isActive }) => ({ id, type, title, subtitle, image, isActive }))} />
    </>
  );
}
