import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { BannerManager } from "@/components/admin/banner-manager";

export const metadata = { title: "Bannerlar" };
export default async function AdminBannersPage() {
  await requirePagePermission("banners.view");
  const banners = await prisma.banner.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <PageHeader title="Bannerlar" text="Ana sayfadaki kampanya görselleri." />

      <BannerManager initialBanners={banners} />
    </div>
  );
}
