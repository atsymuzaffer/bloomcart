import { getCategories } from "@/lib/data/catalog";
import { getPublicSiteSettings, getNavigationItems, getActiveDeliveryZones } from "@/lib/data/settings";
import { getUserFavorites } from "@/lib/actions/favorites";
import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { FavoritesProvider } from "@/components/shared/favorites-provider";

import { AuthWatcher } from "@/components/shared/auth-watcher";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, settings, navItems, serverFavorites, footer1, footer2, footer3, rawZones] = await Promise.all([
    getCategories(),
    getPublicSiteSettings(),
    getNavigationItems("HEADER_MAIN"),
    getUserFavorites(),
    getNavigationItems("FOOTER_1"),
    getNavigationItems("FOOTER_2"),
    getNavigationItems("FOOTER_3"),
    getActiveDeliveryZones(),
  ]);

  const deliveryZones = rawZones.map((z) => ({
    id: z.id,
    name: z.name,
    districts: z.districts,
    fee: Number(z.fee),
    sameDayCutoffTime: z.sameDayCutoffTime,
  }));

  const navCategories = categories.map((c) => ({
    name: c.name,
    slug: c.slug,
    showInMainNav: (c as any).showInMainNav,
    children: (c.children ?? []).map((ch) => ({
      name: ch.name,
      slug: ch.slug,
      children: (ch.children ?? []).map((gc) => ({
        name: gc.name,
        slug: gc.slug,
      })),
    })),
  }));

  return (
    <FavoritesProvider serverFavorites={serverFavorites}>
      <AuthWatcher />
      <div className="flex min-h-full flex-1 flex-col bg-white">
        <SiteHeader
          categories={navCategories}
          settings={settings}
          navigationItems={navItems}
          deliveryZones={deliveryZones}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} footer1={footer1} footer2={footer2} footer3={footer3} />
      </div>
    </FavoritesProvider>
  );
}


