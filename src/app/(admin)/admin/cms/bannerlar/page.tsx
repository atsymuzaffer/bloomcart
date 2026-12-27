import { prisma } from "@/lib/prisma";
import { BannerManager } from "@/components/admin/banner-manager";

export const metadata = { title: "Banner Yönetimi | Admin Paneli" };
export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const banners = await prisma.banner.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Ana Sayfa Banner Yönetimi</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Ana sayfada görünen <strong>Üst 2&apos;li Kampanya Bannerları</strong> ve <strong>Alt 3&apos;lü Fırsat Bannerlarını</strong> sekmelerden ayrı ayrı yönetebilir, sıralamasını değiştirebilir veya pasife alabilirsiniz.
        </p>
      </div>

      <BannerManager initialBanners={banners} />
    </div>
  );
}
