"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  List,
  MapPin,
  Phone,
  ShieldCheck,
  Flower,
  CaretDown,
  Gift,
  Tag,
} from "@phosphor-icons/react/ssr";
import {
  AnimatedHeart,
  AnimatedCart,
  AnimatedUser,
  AnimatedTruck,
  AnimatedBell,
} from "@/components/ui/animated-icons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CartSheet } from "@/components/cart/cart-sheet";
import { LiveSearch } from "@/components/shared/live-search";
import { DistrictSelectorModal } from "@/components/shared/district-selector-modal";
import { QuickViewModal } from "@/components/shared/quick-view-modal";
import { useCartCount, useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { useFavorites } from "@/components/shared/favorites-provider";
import { cn } from "@/lib/utils";
import { MegaMenu, TopCategoryMenu, OccasionsDropdownMenu } from "./mega-menu";

export interface NavCategory {
  name: string;
  slug: string;
  showInMainNav?: boolean;
  children?: NavCategory[];
}

export interface NavigationItemData {
  id?: string;
  label: string;
  href: string;
  badgeText?: string | null;
  isActive?: boolean;
  isMegaMenu?: boolean;
}

export interface HeaderSettings {
  siteName?: string;
  logoUrl?: string | null;
  phone?: string;
  announcementText?: string | null;
  announcementActive?: boolean;
  announcementUrl?: string | null;
}

export function SiteHeader({
  categories = [],
  settings,
  navigationItems = [],
  deliveryZones = [],
}: {
  categories?: NavCategory[];
  settings?: HeaderSettings | null;
  navigationItems?: NavigationItemData[];
  deliveryZones?: any[];
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cartCount = useCartCount();
  const openCart = useCartStore((s) => s.openCart);
  const [mounted, setMounted] = useState(false);
  const openDistrictModal = useUIStore((s) => s.openDistrictModal);
  
  // Safe store reads to prevent hydration mismatch
  const selectedCity = useUIStore((s) => s.selectedCity);
  const selectedDistrict = useUIStore((s) => s.selectedDistrict);
  const { favorites: userFavorites, mounted: favMounted } = useFavorites();
  
  const displayCity = mounted ? selectedCity : "İstanbul";
  const displayDistrict = mounted ? selectedDistrict : "Kadıköy";
  const favoritesCount = (mounted && favMounted) ? userFavorites.length : 0;

  const { data: session } = useSession();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showAnnouncement = settings?.announcementActive !== false && settings?.announcementText;
  const navList = navigationItems.length > 0
    ? navigationItems
    : [
        { href: "/kategori/tum-cicekler", label: "Tüm Çiçekler" },
        { href: "/kategori/guller", label: "Güller" },
        { href: "/kategori/orkide", label: "Orkideler" },
        { href: "/kategori/cicek-buketleri", label: "Taze Buketler" },
        { href: "/siparis-takip", label: "Sipariş Takibi" },
        { href: "/hatirlatici", label: "Özel Gün Hatırlatıcı" },
      ];

  const flowerCategories = categories.filter((c) => c.slug !== "gonderim-amaci");
  const occasionCategory = categories.find((c) => c.slug === "gonderim-amaci");
  const occasions = occasionCategory?.children || [];

  return (
    <>
      {/* 1. Üst Duyuru & İletişim Barı */}
      {showAnnouncement && (
        <div className="bg-[#e8f6e9] text-emerald-950 text-[11px] sm:text-xs py-2 px-4 border-b border-emerald-100">
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="bg-emerald-600 text-white font-bold px-2 py-0.5 rounded text-[10px] shrink-0 tracking-wide uppercase">
                Duyuru
              </span>
              {settings?.announcementUrl ? (
                <Link href={settings.announcementUrl} className="truncate hover:underline text-emerald-900 font-medium">
                  {settings.announcementText}
                </Link>
              ) : (
                <span className="truncate text-emerald-900 font-medium">{settings?.announcementText}</span>
              )}
            </div>
            <div className="hidden md:flex items-center gap-4 shrink-0 text-[11px] font-medium">
              <Link href="/siparis-takip" className="hover:text-emerald-700 flex items-center gap-1.5 transition-colors">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Sipariş Takibi</span>
              </Link>
              <span className="text-emerald-200">|</span>
              <a href={`tel:${settings?.phone || "+15550000000"}`} className="hover:text-emerald-700 flex items-center gap-1.5 transition-colors font-bold">
                <Phone className="h-3.5 w-3.5" />
                <span>{settings?.phone || "+1 (555) 000-0000"}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 2. Ana Header & Navigasyon */}
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-200 border-b",
          scrolled
            ? "border-slate-200/90 bg-white/98 backdrop-blur-md shadow-xs"
            : "border-slate-200 bg-white"
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Sol: Logo & İlçe Seçici */}
          <div className="flex items-center gap-5">
            <Link href="/" className="flex items-center group">
              {settings?.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteName || "Florist Commerce"}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <span className="text-xl sm:text-2xl font-black tracking-tighter text-emerald-800 flex items-center gap-1.5">
                  <Flower className="h-6 w-6 sm:h-8 sm:w-8 text-rose-500" weight="fill" />
                  Florist Commerce
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDistrictModal}
              className={`hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-all text-left group cursor-pointer ${
                mounted && selectedDistrict
                  ? "border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 text-slate-900 shadow-2xs"
                  : "border-slate-300 bg-white hover:bg-slate-50 text-slate-900 shadow-2xs"
              }`}
            >
              <MapPin className="h-5 w-5 text-emerald-600 shrink-0 transition-transform group-hover:scale-110" weight={mounted && selectedDistrict ? "fill" : "bold"} />
              <div className="flex flex-col leading-none">
                <span className="text-[10px] text-slate-500 font-medium">Teslimat Adresi:</span>
                <span className="font-bold text-xs text-slate-900 mt-0.5">
                  {mounted && selectedDistrict ? `${selectedCity} / ${selectedDistrict}` : "Adres Ekleyiniz"}
                </span>
              </div>
            </button>
          </div>

          {/* Orta: Canlı Arama Çubuğu */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <LiveSearch />
          </div>

          {/* Sağ: Aksiyonlar (Hesap, Favoriler, Sepet, Mobil Menü) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden text-slate-700"
              onClick={openDistrictModal}
              aria-label="Teslimat yeri seç"
            >
              <MapPin className="h-5 w-5 text-emerald-700" />
            </Button>

            <Link 
              href="/favoriler"
              className="al-icon-wrapper hidden md:flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-rose-600 hover:bg-slate-50 px-2.5 py-2 rounded-xl transition-colors group"
            >
              <div className="relative flex items-center justify-center">
                <AnimatedHeart 
                  size={20}
                  color={favoritesCount > 0 ? "#e11d48" : "currentColor"}
                  style={favoritesCount > 0 ? { fill: "#e11d48", fillOpacity: 0.2 } : {}}
                  className="transition-transform group-hover:scale-110"
                />
                {favoritesCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white shadow-xs border border-white leading-none">
                    {favoritesCount}
                  </span>
                )}
              </div>
              <span>Favorilerim</span>
            </Link>

            <Link 
              href="/hesabim/siparislerim"
              className="al-icon-wrapper hidden md:flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-50 px-2 py-2 rounded-md transition-colors"
            >
              <AnimatedTruck size={20} />
              <span>Siparişlerim</span>
            </Link>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="al-icon-wrapper hidden md:flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 hover:bg-slate-50 px-2 py-2 rounded-md transition-colors outline-none cursor-pointer">
                    <AnimatedUser size={20} />
                    <span>Hesabım</span>
                    <CaretDown className="h-3 w-3" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-xl p-2">
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hesabim/siparislerim" className="py-2">Siparişlerim</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hesabim/kuponlar" className="py-2">Kuponlarım</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hesabim/degerlendirmeler" className="py-2">Değerlendirmelerim</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/favoriler" className="py-2">Favorilerim</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hatirlatici" className="py-2">Hatırlatma Servisi</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hesabim/uyelik-bilgileri" className="py-2">Üyelik Bilgilerim</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hesabim/adreslerim" className="py-2">Kayıtlı Adreslerim</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/hesabim/mesajlar" className="py-2">Mesaj ve Taleplerim</Link>
                  </DropdownMenuItem>
                  {(session.user.role === "ADMIN" || session.user.role === "STAFF") && (
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link href="/admin" className="py-2 font-bold text-emerald-700">Yönetim Paneli</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={async () => {
                      useCartStore.getState().clear();
                      useUIStore.getState().clearFavorites();
                      try {
                        localStorage.removeItem("cicek-sepeti");
                        localStorage.removeItem("florist-commerce:guest:ui");
                      } catch (e) {}
                      await signOut({ callbackUrl: "/" });
                    }}
                    className="text-rose-600 cursor-pointer py-2 border-t mt-1"
                  >
                    Çıkış Yap
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link 
                href="/giris"
                className="al-icon-wrapper hidden md:flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 hover:bg-slate-50 px-2 py-2 rounded-md transition-colors outline-none"
              >
                <AnimatedUser size={20} />
                <span>Hesabım</span>
                <CaretDown className="h-3 w-3" />
              </Link>
            )}

            <div className="relative ml-2 inline-flex items-center shrink-0">
              <button
                type="button"
                onClick={openCart}
                aria-label={`Sepetim, ${cartCount} ürün`}
                style={{
                  backgroundColor: "#51b549",
                  width: "56px",
                  height: "40px",
                  minWidth: "56px",
                  minHeight: "40px",
                }}
                className="al-icon-wrapper flex shrink-0 items-center justify-center rounded-xl text-white shadow-xs hover:brightness-95 transition-all cursor-pointer"
              >
                <AnimatedCart size={20} color="#ffffff" />
              </button>
              {cartCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    backgroundColor: "#d32f2f",
                    color: "#ffffff",
                  }}
                  className="pointer-events-none z-30 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black shadow-md border-2 border-white leading-none shrink-0"
                >
                  {cartCount}
                </span>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-slate-700 rounded-xl"
              aria-label="Menüyü aç"
              onClick={() => setMobileOpen(true)}
            >
              <List className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Alt Kısım: Kategori Linkleri Barı (Desktop) */}
        <div className="hidden lg:block border-t border-slate-200/80 bg-slate-50/90 px-4 sm:px-6 lg:px-8 relative shadow-2xs">
          <div className="mx-auto flex h-11 max-w-7xl items-center justify-between">
            <nav className="flex items-center justify-between w-full min-w-0 py-1 gap-1 lg:gap-1.5 xl:gap-2">
              {/* 1. Kategoriler Mega Menü (Aktif ise göster) */}
              {(() => {
                const megaItem = navigationItems.find(
                  (i) => i.isMegaMenu || i.href === "/kategori/tum-cicekler" || i.label === "Kategoriler"
                );
                const showMega = navigationItems.length > 0 ? Boolean(megaItem && megaItem.isActive !== false) : true;
                return showMega ? <MegaMenu categories={flowerCategories} /> : null;
              })()}

              {/* 2. Özel Menü Bağlantıları */}
              {navigationItems.length > 0
                ? navigationItems
                    .filter((item) => {
                      const isSys =
                        item.isMegaMenu ||
                        item.href === "/kategori/tum-cicekler" ||
                        item.label === "Kategoriler" ||
                        item.href === "/indirimdekiler" ||
                        item.label === "İndirimdekiler";
                      return !isSys && (item.isActive ?? true);
                    })
                    .map((item) => {
                      const cleanSlug = item.href.replace("/kategori/", "").replace("/", "");
                      const matchedCategory = categories.find(
                        (c) => c.slug === cleanSlug || `/kategori/${c.slug}` === item.href
                      );

                      if (matchedCategory && matchedCategory.children && matchedCategory.children.length > 0) {
                        return (
                          <TopCategoryMenu
                            key={item.id || item.href}
                            category={matchedCategory}
                            label={item.label}
                            href={item.href}
                          />
                        );
                      }

                      return (
                        <Link
                          key={item.id || item.href}
                          href={item.href}
                          className="px-2 py-1 xl:px-2.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-emerald-800 hover:bg-slate-100/90 transition-all flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          {item.label}
                        </Link>
                      );
                    })
                : flowerCategories
                    .filter((c) => c.showInMainNav)
                    .map((category) => (
                      <TopCategoryMenu key={category.slug} category={category} />
                    ))}

              {/* Gönderim Amacı Menüsü (Eğer yönetim panelindeki listede yoksa fallback olarak ekle) */}
              {!navigationItems.some((item) => item.href.includes("gonderim-amaci")) && occasions.length > 0 && (
                <OccasionsDropdownMenu occasions={occasions} />
              )}

              {/* 3. İndirimdekiler Fırsat Menü Butonu (Aktif ise göster) */}
              {(() => {
                const discountItem = navigationItems.find(
                  (i) => i.href === "/indirimdekiler" || i.label === "İndirimdekiler"
                );
                const showDiscount = navigationItems.length > 0 ? Boolean(discountItem && discountItem.isActive !== false) : true;
                return showDiscount ? (
                  <Link
                    href="/indirimdekiler"
                    className="px-2.5 py-1 rounded-xl text-xs font-bold text-rose-700 bg-rose-50/80 hover:bg-rose-100 hover:text-rose-800 border border-rose-200/80 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-2xs group"
                  >
                    <Tag className="h-3.5 w-3.5 text-rose-600 group-hover:scale-110 transition-transform" weight="fill" />
                    <span>İndirimdekiler</span>
                    <span className="text-[10px] bg-rose-600 text-white px-1.5 py-0.2 rounded-md">Fırsat</span>
                  </Link>
                ) : null;
              })()}
            </nav>
          </div>
        </div>

        {/* Mobil Arama */}
        <div className="p-3 md:hidden border-t border-slate-200 bg-slate-50">
          <LiveSearch />
        </div>
      </header>

      {/* Mobil Menü Çekmecesi */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-full max-w-xs overflow-y-auto">
          <SheetHeader className="flex flex-row items-center justify-between pb-4 border-b">
            <SheetTitle className="font-heading text-lg font-bold text-emerald-950">Florist Commerce</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-4 py-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openDistrictModal();
              }}
              className="flex items-center gap-2 p-3 rounded-xl bg-slate-100 text-slate-900 text-xs font-semibold border border-slate-200"
            >
              <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
              <span className="truncate">Teslimat: {displayCity} / {displayDistrict}</span>
            </button>

            {/* 1. Çiçek Kategorileri */}
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-2 flex items-center gap-1.5 mb-1.5">
                <Flower className="h-3.5 w-3.5 text-emerald-700" />
                <span>Çiçek Kategorileri</span>
              </p>
              {flowerCategories.map((category) => (
                <div key={category.slug} className="mb-1">
                  {category.children && category.children.length > 0 ? (
                    <details className="group">
                      <summary className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold hover:bg-slate-100 text-slate-800 list-none [&::-webkit-details-marker]:hidden">
                        <span>{category.name}</span>
                        <CaretDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180 text-slate-400" />
                      </summary>
                      <div className="pl-4 pr-2 pb-2 pt-1 flex flex-col gap-1 border-l-2 border-emerald-100 ml-4 mt-1 max-h-52 overflow-y-auto">
                        <Link
                          href={`/kategori/${category.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="text-xs font-bold text-emerald-700 py-1 hover:underline"
                        >
                          Tüm {category.name} Ürünleri
                        </Link>
                        {category.children.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/kategori/${sub.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="text-xs text-slate-600 py-1 hover:text-emerald-700 font-medium"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </details>
                  ) : (
                    <Link
                      href={`/kategori/${category.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs font-semibold hover:bg-slate-100 text-slate-800"
                    >
                      {category.name}
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* 2. Gönderim Amacı */}
            {occasions.length > 0 && (
              <>
                <div className="h-px bg-slate-200 my-1" />
                <div className="space-y-1">
                  <details className="group">
                    <summary className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold bg-purple-50/80 text-purple-900 border border-purple-200 list-none [&::-webkit-details-marker]:hidden">
                      <span className="flex items-center gap-1.5">
                        <Gift className="h-4 w-4 text-purple-600" />
                        <span>Gönderim Amacı ({occasions.length})</span>
                      </span>
                      <CaretDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180 text-purple-600" />
                    </summary>
                    <div className="pl-3 pr-2 pb-2 pt-2 flex flex-col gap-1 border-l-2 border-purple-200 ml-3 mt-1 max-h-56 overflow-y-auto">
                      {occasions.map((occ) => (
                        <Link
                          key={occ.slug}
                          href={`/kategori/${occ.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="text-xs text-slate-700 py-1.5 px-2 rounded-lg hover:bg-purple-100/60 hover:text-purple-900 font-medium"
                        >
                          {occ.name}
                        </Link>
                      ))}
                    </div>
                  </details>
                </div>
              </>
            )}

            <div className="h-px bg-slate-200" />

            {/* 3. Hızlı Menü */}
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-2">
                Hızlı Menü
              </p>
              {navList.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium hover:bg-slate-100 text-slate-800"
                >
                  <span>{link.label}</span>
                  {link.badgeText && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {link.badgeText}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <CartSheet />
      <DistrictSelectorModal deliveryZones={deliveryZones} />
      <QuickViewModal />
    </>
  );
}
