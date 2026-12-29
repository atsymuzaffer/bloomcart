import { WhatsappLogo } from "@phosphor-icons/react/ssr";
import { AuthWatcher } from "@/components/shared/auth-watcher";
import { CookieNotice } from "@/components/shared/cookie-consent";
import { FavoritesProvider } from "@/components/shared/favorites-provider";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { StoreProvider } from "@/components/shared/store-provider";
import { getUserFavorites } from "@/lib/actions/favorites";
import { OCCASION_ROOT, getCategories } from "@/lib/data/catalog";
import { getValidCouponCode } from "@/lib/data/coupons";
import { getActiveDeliveryZones, getNavigationItems, getPublicSiteSettings } from "@/lib/data/settings";
import { buildMainNav, normalizeHref } from "@/lib/nav";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings, navItems, favorites, footer1, footer2, footer3, rawZones] = await Promise.all([
    getCategories(),
    getPublicSiteSettings(),
    getNavigationItems("HEADER_MAIN"),
    getUserFavorites(),
    getNavigationItems("FOOTER_1"),
    getNavigationItems("FOOTER_2"),
    getNavigationItems("FOOTER_3"),
    getActiveDeliveryZones(),
  ]);
  const zones = rawZones.map(({ id, name, districts, fee, sameDayCutoffTime }) => ({
    id, name, districts, fee: Number(fee), sameDayCutoffTime,
  }));
  const toFooterLinks = (items: { label: string; href: string }[]) =>
    items.map(({ label, href }) => ({ label, href: normalizeHref(href) }));
  const categoryLinks = [
    { label: "Tüm çiçekler", href: "/cicekler" },
    ...categories.filter((c) => c.slug !== OCCASION_ROOT).map((c) => ({ label: c.name, href: `/kategori/${c.slug}` })),
    { label: "İndirimdekiler", href: "/indirimdekiler" },
  ];

  return (
    <StoreProvider
      config={{
        siteName: settings.siteName,
        freeShippingThreshold: settings.freeShippingThreshold,
        minOrderAmount: settings.minOrderAmount,
        guestCheckoutEnabled: settings.guestCheckoutEnabled,
        zones,
      }}
    >
      <FavoritesProvider serverFavorites={favorites}>
        <AuthWatcher />
        <div className="flex min-h-full flex-1 flex-col">
          <SiteHeader settings={settings} nav={buildMainNav(categories, navItems, OCCASION_ROOT)} />
          <main id="icerik" className="flex-1">{children}</main>
          <SiteFooter
            settings={settings}
            categoryLinks={categoryLinks}
            columns={[toFooterLinks(footer1), toFooterLinks(footer2), toFooterLinks(footer3)]}
            newsletterCoupon={Boolean(await getValidCouponCode(settings.newsletterCouponCode))}
          />
        </div>
        {settings.whatsapp && (
          <a
            href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp'tan yazın"
            className="fixed bottom-6 right-6 z-30 hidden size-14 place-items-center rounded-full bg-[#128c7e] text-white shadow-lg hover:bg-[#0f766a] lg:grid"
          >
            <WhatsappLogo className="size-8" weight="fill" />
          </a>
        )}
        <CookieNotice />
      </FavoritesProvider>
    </StoreProvider>
  );
}
