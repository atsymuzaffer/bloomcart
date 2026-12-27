import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { HomeBuilderManager } from "@/components/admin/home-builder-manager";

export const metadata = {
  title: "Ana Sayfa Yöneticisi | Florist Commerce Admin",
};

export const dynamic = "force-dynamic";

export default async function HomeBuilderPage() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/admin/login");
  }

  // Veritabanındaki aktif/pasif tüm section'ları çek
  let sections = await prisma.homeSection.findMany({
    orderBy: { order: "asc" },
  });

  // Eğer veritabanı boşsa varsayılan ana sayfa bloklarını otomatik oluştur
  if (sections.length === 0) {
    const defaultSections = [
      { type: "CATEGORY_STORIES", title: "Kategori Hikayeleri (Stories)", order: 0 },
      { type: "CAMPAIGN_BANNERS", title: "Üst Kampanya Bannerları (2'li)", order: 1 },
      { type: "FAVORITES", title: "Favorilerim Vitrini", order: 2 },
      { type: "CATEGORY_PROMOS", title: "Öne Çıkan Kategori Kartları & Bannerları", order: 3 },
      { type: "CAMPAIGN_BANNERS_2", title: "Alt Kampanya Bannerları", order: 4 },
      { type: "PRODUCT_SHELF", title: "Seçili Ürünler Vitrini", order: 5 },
      { type: "TRUST_BAR", title: "Neden Biz? / Güven Rozetleri", order: 6 },
      { type: "REVIEWS", title: "Müşteri Değerlendirmeleri & Sosyal Kanıt", order: 7 },
    ];

    for (const s of defaultSections) {
      await prisma.homeSection.create({
        data: {
          type: s.type,
          title: s.title,
          order: s.order,
          isActive: true,
          settings: {},
        },
      });
    }

    sections = await prisma.homeSection.findMany({
      orderBy: { order: "asc" },
    });
  }

  // Ana sayfada gösterilen kategorileri de çekelim
  const homepageCategories = await prisma.category.findMany({
    where: { showOnHomepage: true },
    select: { id: true, name: true, slug: true, homepageOrder: true, image: true },
    orderBy: { homepageOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Ana Sayfa Vitrin Yöneticisi</h1>
        <p className="text-muted-foreground mt-2">
          Ana sayfanızdaki blokların (vitrin, banner, hikayeler, kategoriler vb.) sırasını, başlıklarını ve görünürlüğünü buradan yönetebilirsiniz.
        </p>
      </div>

      <HomeBuilderManager
        initialSections={sections}
        homepageCategories={homepageCategories}
      />
    </div>
  );
}
