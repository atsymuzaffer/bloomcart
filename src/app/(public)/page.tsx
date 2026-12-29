import { Fragment } from "react";
import { FavoritesShelf } from "@/components/home/favorites-shelf";
import { GiftCardHero } from "@/components/home/gift-card-hero";
import {
  BlogSection, CampaignBanners, CategoryPromos, CategoryRow, CustomerReviews, DeliveryFacts, ProductShelf,
} from "@/components/home/sections";
import { OCCASION_ROOT, getApprovedReviews, getCategories, getHomepageCategories, getHomepageProducts } from "@/lib/data/catalog";
import {
  getActiveBanners, getActiveDeliveryZones, getDeliverySlots, getGiftNoteTemplates, getPublicSiteSettings,
} from "@/lib/data/settings";
import { DEFAULT_HOME_SECTIONS, cleanSectionTitle } from "@/lib/constants/home-sections";
import { prisma } from "@/lib/prisma";

// Panelde vitrin kurulmadıysa gösterilen düzen
const DEFAULT_LAYOUT = DEFAULT_HOME_SECTIONS.map((type) => ({ id: type as string, type: type as string, title: null, subtitle: null, image: null }));

export default async function HomePage() {
  const [categories, homepageCategories, products, banners, zones, slots, templates, settings, reviews, posts, saved, hero] = await Promise.all([
    getCategories(),
    getHomepageCategories(),
    getHomepageProducts(),
    getActiveBanners(),
    getActiveDeliveryZones(),
    getDeliverySlots(),
    getGiftNoteTemplates(),
    getPublicSiteSettings(),
    getApprovedReviews(6),
    prisma.blogPost.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.homeSection.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    prisma.homeSection.count({ where: { type: "GIFT_CARD_HERO" } }),
  ]);

  // Eski kurulumlarda hediye kartı bölümü listede yoktur; panelden kapatılmadıkça en üstte durur
  const sections = saved.length === 0 ? DEFAULT_LAYOUT : hero === 0 ? [DEFAULT_LAYOUT[0], ...saved] : saved;

  const occasions = (categories.find((c) => c.slug === OCCASION_ROOT)?.children ?? []).map((occasion) => ({
    name: occasion.name,
    href: `/kategori/${occasion.slug}`,
    messages: templates
      .filter((t) => t.category.toLocaleLowerCase("tr-TR") === occasion.name.toLocaleLowerCase("tr-TR"))
      .map((t) => t.message),
  }));
  const top = banners.filter((b) => b.location !== "BOTTOM");
  const bottom = banners.filter((b) => b.location === "BOTTOM");
  const cutoff = zones.map((z) => z.sameDayCutoffTime).sort().at(-1) ?? null;

  const render = ({ type, title: savedTitle, subtitle, image }: (typeof sections)[number]) => {
    const title = cleanSectionTitle(savedTitle);
    switch (type) {
      case "GIFT_CARD_HERO":
        return <GiftCardHero occasions={occasions} image={image} />;
      case "CATEGORY_STORIES":
        return <CategoryRow title={title} categories={categories.filter((c) => c.slug !== OCCASION_ROOT)} />;
      case "CAMPAIGN_BANNERS":
        return <CampaignBanners banners={top} />;
      case "CAMPAIGN_BANNERS_2":
        return <CampaignBanners banners={bottom} />;
      case "FAVORITES":
        return <FavoritesShelf products={products} />;
      case "CATEGORY_PROMOS":
        return <CategoryPromos title={title} categories={homepageCategories} />;
      case "PRODUCT_SHELF":
        return <ProductShelf title={title || "Bu hafta vitrinde"} subtitle={subtitle} products={products.slice(0, 8)} />;
      case "TRUST_BAR":
        return <DeliveryFacts cutoff={cutoff} zoneCount={zones.length} slotCount={slots.length} freeShippingThreshold={settings.freeShippingThreshold} />;
      case "REVIEWS":
        return <CustomerReviews title={title} reviews={reviews} />;
      case "BLOG":
        return <BlogSection title={title} posts={posts} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-14 lg:gap-20">
      {sections.map((section) => <Fragment key={section.id}>{render(section)}</Fragment>)}
    </div>
  );
}
