import { getCategories, getHomepageCategories, getHomepageProducts } from "@/lib/data/catalog";
import { getActiveBanners } from "@/lib/data/settings";
import { CategoryStoryCarousel } from "@/components/home/category-story-carousel";
import { CampaignGrid } from "@/components/home/campaign-grid";
import { CategoryBannerGrid } from "@/components/home/secondary-campaign-tiles";
import { FavoritesShelf } from "@/components/home/favorites-shelf";
import { ProductShelf } from "@/components/home/product-shelf";
import { WhyUsSection } from "@/components/home/why-us-section";
import { ReviewsSocialProof } from "@/components/home/reviews-social-proof";
import { AuthWatcher } from "@/components/shared/auth-watcher";
import type { ProductCardData } from "@/components/shared/product-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, banners, homepageCategories, homepageProductsData] = await Promise.all([
    getCategories(),
    getActiveBanners(),
    getHomepageCategories(),
    getHomepageProducts(),
  ]);

  const homepageProducts: ProductCardData[] = homepageProductsData
    .filter((p) => p.variants.length > 0)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      price: Number(p.variants[0].price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      image: p.images[0]?.url ?? null,
      badge: p.isFeatured ? "Öne Çıkan" : undefined,
      variantId: p.variants[0].id,
      variantLabel: p.variants[0].label ?? p.variants[0].size,
    }));

  const storyCategories = categories.filter((c) => c.slug !== "gonderim-amaci");

  const topBanners = banners.filter((b) => b.location === "TOP");
  const bottomBanners = banners.filter((b) => b.location === "BOTTOM");

  // Geriye dönük uyumluluk için: eğer location ayarı yoksa ilk 2'si üst, kalanlar alt
  const zone1Banners = topBanners.length > 0 ? topBanners : banners.slice(0, 2);
  const zone2Banners = bottomBanners.length > 0 ? bottomBanners : (topBanners.length > 0 ? [] : banners.slice(2));
  
  const sections = await prisma.homeSection.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="flex flex-col bg-white">
      {/* Logout'ta favorileri temizleyen sessiz client watcher */}
      <AuthWatcher />

      {sections.length > 0 ? (
        sections.map((section) => {
          switch (section.type) {
            case "CATEGORY_STORIES":
              return <CategoryStoryCarousel key={section.id} categories={storyCategories} />;
            case "CAMPAIGN_BANNERS":
              return zone1Banners.length > 0 ? <CampaignGrid key={section.id} banners={zone1Banners} /> : null;
            case "FAVORITES":
              return <FavoritesShelf key={section.id} allProducts={homepageProducts} small={true} />;
            case "CATEGORY_PROMOS":
              return <CategoryBannerGrid key={section.id} categories={homepageCategories} />;
            case "CAMPAIGN_BANNERS_2":
              return zone2Banners.length > 0 ? <CampaignGrid key={section.id} banners={zone2Banners} /> : null;
            case "PRODUCT_SHELF":
              return homepageProducts.length > 0 ? (
                <ProductShelf
                  key={section.id}
                  title={section.title || "Seçili Ürünler"}
                  subtitle={section.subtitle || "Sizin için özenle seçtiğimiz taze aranjmanlar"}
                  viewAllUrl="/kategori/tum-cicekler"
                  products={homepageProducts}
                />
              ) : null;
            case "TRUST_BAR":
              return <WhyUsSection key={section.id} />;
            case "REVIEWS":
              return <ReviewsSocialProof key={section.id} />;
            default:
              return null;
          }
        })
      ) : (
        <>
          {/* Fallback to static layout if no sections defined yet */}
          <CategoryStoryCarousel categories={storyCategories} />
          {zone1Banners.length > 0 && <CampaignGrid banners={zone1Banners} />}
          <FavoritesShelf allProducts={homepageProducts} small={true} />
          <CategoryBannerGrid categories={homepageCategories} />
          {zone2Banners.length > 0 && <CampaignGrid banners={zone2Banners} />}
          {homepageProducts.length > 0 && (
            <ProductShelf
              title="Seçili Ürünler"
              subtitle="Sizin için özenle seçtiğimiz taze aranjmanlar"
              viewAllUrl="/kategori/tum-cicekler"
              products={homepageProducts}
            />
          )}
          <WhyUsSection />
          <ReviewsSocialProof />
        </>
      )}
    </div>
  );
}
