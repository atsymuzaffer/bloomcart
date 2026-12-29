"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { CaretDown, Heart, List, MapPin, Package, Phone, ShoppingBag, User } from "@phosphor-icons/react/ssr";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CartSheet } from "@/components/cart/cart-sheet";
import { Brand } from "@/components/shared/brand";
import { DistrictSelectorModal } from "@/components/shared/district-selector-modal";
import { useFavorites } from "@/components/shared/favorites-provider";
import { LiveSearch } from "@/components/shared/live-search";
import { MobileTabBar } from "@/components/shared/mobile-tab-bar";
import { QuickViewModal } from "@/components/shared/quick-view-modal";
import { useMounted } from "@/hooks/use-mounted";
import { clearClientData } from "@/lib/client-data";
import { cn } from "@/lib/utils";
import { useCartCount, useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import type { NavLink } from "@/types/nav";
import type { PublicSiteSettings } from "@/types/settings";

const ACCOUNT_LINKS = [
  { href: "/hesabim/siparislerim", label: "Siparişlerim" },
  { href: "/hesabim/adreslerim", label: "Adreslerim" },
  { href: "/hesabim/kuponlar", label: "Kuponlarım" },
  { href: "/hatirlatici", label: "Hatırlatıcılarım" },
  { href: "/hesabim/degerlendirmeler", label: "Değerlendirmelerim" },
  { href: "/hesabim/mesajlar", label: "Mesajlarım" },
  { href: "/hesabim/uyelik-bilgileri", label: "Üyelik bilgilerim" },
];

export function SiteHeader({ settings, nav }: { settings: PublicSiteSettings; nav: NavLink[] }) {
  const pathname = usePathname();
  const mounted = useMounted();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartCount();
  const openCart = useCartStore((s) => s.openCart);
  const openDistrictModal = useUIStore((s) => s.openDistrictModal);
  const city = useUIStore((s) => s.city);
  const district = useUIStore((s) => s.district);
  const { favorites } = useFavorites();
  const { data: session } = useSession();
  const isStaff = session?.user?.role === "ADMIN" || session?.user?.role === "STAFF";
  const location = mounted && district ? `${district}, ${city}` : null;
  const visibleCartCount = mounted ? cartCount : 0;

  const handleSignOut = () => {
    clearClientData();
    signOut({ callbackUrl: "/" });
  };

  return (
    <>
      <a
        href="#icerik"
        className="sr-only z-50 rounded-full bg-primary px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        İçeriğe geç
      </a>

      <div className="bg-emerald-900 text-sm text-white">
        <div className="container-shop flex min-h-9 items-center justify-center gap-6 py-1.5 md:justify-between">
          {settings.announcementActive && settings.announcementText ? (
            settings.announcementUrl ? (
              <Link href={settings.announcementUrl} className="text-center underline-offset-4 hover:underline">
                {settings.announcementText}
              </Link>
            ) : (
              <span className="text-center">{settings.announcementText}</span>
            )
          ) : (
            <span className="hidden md:block" />
          )}
          <div className="hidden shrink-0 items-center gap-6 md:flex">
            <Link href="/siparis-takip" className="flex items-center gap-1.5 underline-offset-4 hover:underline">
              <Package className="size-4" /> Sipariş takibi
            </Link>
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-1.5 underline-offset-4 hover:underline">
              <Phone className="size-4" /> {settings.phone}
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-white">
        <div className="container-shop flex h-16 items-center gap-3 lg:h-20 lg:gap-6">
          <button
            type="button"
            className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-secondary lg:hidden"
            aria-label="Menüyü aç"
            onClick={() => setMenuOpen(true)}
          >
            <List className="size-6" />
          </button>

          <Link href="/" className="shrink-0" aria-label={`${settings.siteName}, ana sayfa`}>
            <Brand name={settings.siteName} logoUrl={settings.logoUrl} />
          </Link>

          <div className="hidden flex-1 md:block">
            <LiveSearch />
          </div>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={openDistrictModal}
              className="hidden max-w-52 items-center gap-2 rounded-full px-3 py-2 text-left text-sm hover:bg-secondary xl:flex"
            >
              <MapPin className="size-5 shrink-0 text-primary" weight={location ? "fill" : "regular"} />
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">Teslimat yeri</span>
                <span className="block truncate font-semibold">{location ?? "İlçe seçin"}</span>
              </span>
            </button>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="hidden items-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold hover:bg-secondary lg:flex">
                  <User className="size-5" /> Hesabım <CaretDown className="size-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 p-2">
                  {ACCOUNT_LINKS.map((link) => (
                    <DropdownMenuItem key={link.href} asChild>
                      <Link href={link.href} className="cursor-pointer px-3 py-2">{link.label}</Link>
                    </DropdownMenuItem>
                  ))}
                  {isStaff && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="cursor-pointer px-3 py-2 font-semibold text-primary">Yönetim paneli</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleSignOut} className="cursor-pointer px-3 py-2">Çıkış yap</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/giris" className="hidden items-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold hover:bg-secondary lg:flex">
                <User className="size-5" /> Giriş yap
              </Link>
            )}

            <Link href="/favoriler" aria-label={`Favorilerim, ${favorites.length} ürün`} className="relative hidden size-11 place-items-center rounded-full hover:bg-secondary lg:grid">
              <Heart className="size-6" />
              {favorites.length > 0 && <CountBadge className="bg-accent" count={favorites.length} />}
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Sepetim, ${visibleCartCount} ürün`}
              className="relative grid size-11 place-items-center rounded-full hover:bg-secondary"
            >
              <ShoppingBag className="size-6" />
              {visibleCartCount > 0 && <CountBadge className="bg-primary" count={visibleCartCount} />}
            </button>
          </div>
        </div>

        <div className="container-shop pb-3 md:hidden">
          <LiveSearch />
        </div>

        <nav aria-label="Kategoriler" className="hidden border-t border-border lg:block">
          <ul className="container-shop flex items-center gap-1">
            {nav.map((item) => (
              <DesktopNavItem key={item.label} item={item} isActive={pathname === item.href && !(item.href === "/cicekler" && item.children.length > 0)} />
            ))}
          </ul>
        </nav>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[86vw] gap-0 overflow-y-auto p-0 sm:max-w-sm">
          <SheetHeader className="border-b border-border p-5">
            <SheetTitle asChild>
              <div><Brand name={settings.siteName} logoUrl={settings.mobileLogoUrl ?? settings.logoUrl} /></div>
            </SheetTitle>
          </SheetHeader>
          <MobileMenu
            nav={nav}
            close={() => setMenuOpen(false)}
            accountLinks={session?.user ? ACCOUNT_LINKS : null}
            isStaff={isStaff}
            onSignOut={handleSignOut}
            location={location}
            openLocation={openDistrictModal}
          />
        </SheetContent>
      </Sheet>

      <CartSheet />
      <DistrictSelectorModal />
      <QuickViewModal />
      <MobileTabBar openMenu={() => setMenuOpen(true)} cartCount={visibleCartCount} />
    </>
  );
}

function CountBadge({ count, className }: { count: number; className: string }) {
  return (
    <span className={cn("absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs font-bold tabular-nums text-white", className)}>
      {count > 99 ? "99+" : count}
    </span>
  );
}

function DesktopNavItem({ item, isActive }: { item: NavLink; isActive: boolean }) {
  // Tıklanan bağlantıdan sonra açılır menü üzerinde fare kalsa da kapanır
  const [closed, setClosed] = useState(false);
  const hasNested = item.children.some((child) => child.children.length > 0);
  return (
    <li className="group relative" onMouseLeave={() => setClosed(false)}>
      <Link
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        onClick={() => setClosed(true)}
        className={cn(
          "flex items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-[0.9375rem] font-medium first:pl-0 hover:border-primary",
          item.highlight && "text-accent hover:border-accent",
          isActive && "border-primary"
        )}
      >
        {item.label}
        {item.badge && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">{item.badge}</span>}
        {item.children.length > 0 && <CaretDown className="size-3 text-muted-foreground" />}
      </Link>
      {item.children.length > 0 && !closed && (
        <div className="invisible absolute left-0 top-full z-50 pt-px opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
          <div className={cn("rounded-b-xl border border-t-0 border-border bg-white p-5 shadow-xl", hasNested ? "grid w-[44rem] grid-cols-3 gap-6" : "w-60")}>
            {item.children.map((child) => (
              <div key={child.href}>
                <Link href={child.href} onClick={() => setClosed(true)} className={cn("block rounded-lg px-2 py-1.5 hover:bg-secondary", hasNested && "font-semibold")}>
                  {child.label}
                </Link>
                {child.children.map((grandChild) => (
                  <Link key={grandChild.href} href={grandChild.href} onClick={() => setClosed(true)} className="block rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">
                    {grandChild.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </li>
  );
}

function MobileMenu({
  nav, close, accountLinks, isStaff, onSignOut, location, openLocation,
}: {
  nav: NavLink[];
  close: () => void;
  accountLinks: typeof ACCOUNT_LINKS | null;
  isStaff: boolean;
  onSignOut: () => void;
  location: string | null;
  openLocation: () => void;
}) {
  const pathname = usePathname();
  useEffect(() => close, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnızca sayfa değişince kapanmalı
  const row = "flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-base hover:bg-secondary";
  return (
    <div className="p-3 pb-10">
      <button type="button" className={cn(row, "mb-2 gap-3 bg-secondary")} onClick={() => { close(); openLocation(); }}>
        <span className="flex items-center gap-2"><MapPin className="size-5 text-primary" /> {location ?? "Teslimat ilçesini seçin"}</span>
        <span className="text-sm font-semibold text-primary">{location ? "Değiştir" : "Seç"}</span>
      </button>
      {nav.map((item) =>
        item.children.length > 0 ? (
          <details key={item.label} className="group/menu">
            <summary className={cn(row, "cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden")}>
              {item.label} <CaretDown className="size-4 transition-transform group-open/menu:rotate-180" />
            </summary>
            <div className="ml-3 border-l border-border pl-2">
              {item.children.map((child) => (
                <Link key={child.href} href={child.href} onClick={close} className={row}>{child.label}</Link>
              ))}
            </div>
          </details>
        ) : (
          <Link key={item.label} href={item.href} onClick={close} className={cn(row, "font-semibold", item.highlight && "text-accent")}>{item.label}</Link>
        )
      )}
      <div className="my-3 border-t border-border" />
      {(accountLinks ?? [{ href: "/giris", label: "Giriş yap" }, { href: "/kayit", label: "Üye ol" }]).map((link) => (
        <Link key={link.href} href={link.href} onClick={close} className={row}>{link.label}</Link>
      ))}
      <Link href="/siparis-takip" onClick={close} className={row}>Sipariş takibi</Link>
      <Link href="/iletisim" onClick={close} className={row}>İletişim</Link>
      {isStaff && <Link href="/admin" onClick={close} className={cn(row, "font-semibold text-primary")}>Yönetim paneli</Link>}
      {accountLinks && <button type="button" onClick={onSignOut} className={row}>Çıkış yap</button>}
    </div>
  );
}
