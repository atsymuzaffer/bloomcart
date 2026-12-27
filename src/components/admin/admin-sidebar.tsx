"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  AnimatedDashboard,
  AnimatedShield,
  AnimatedBag,
  AnimatedUser,
  AnimatedTag,
  AnimatedFlower,
  AnimatedFolder,
  AnimatedPackage,
  AnimatedList,
  AnimatedMegaphone,
  AnimatedFileText,
  AnimatedBook,
  AnimatedSparkles,
  AnimatedImage,
  AnimatedMail,
  AnimatedTruck,
  AnimatedClock,
  AnimatedSettings,
} from "@/components/ui/animated-icons";
import { Crown, ExternalLink, LogOut, Layout } from "lucide-react";
import { cn } from "@/lib/utils";
import { hasPermission } from "@/lib/constants/permissions";

interface NavItem {
  href: string;
  label: string;
  icon: any;
  exact?: boolean;
  permission?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "YÖNETİM & ÖZET",
    items: [
      { href: "/admin", label: "Genel Bakış", icon: AnimatedDashboard, exact: true },
      { href: "/admin/yoneticiler", label: "Yöneticiler & Yetkiler", icon: AnimatedShield, permission: "admins.manage" },
    ],
  },
  {
    title: "SİPARİŞ & SATIŞ",
    items: [
      { href: "/admin/siparisler", label: "Siparişler", icon: AnimatedBag, permission: "orders.view" },
      { href: "/admin/musteriler", label: "Müşteriler", icon: AnimatedUser, permission: "customers.view" },
      { href: "/admin/kuponlar", label: "Kuponlar & İndirimler", icon: AnimatedTag, permission: "coupons.view" },
    ],
  },
  {
    title: "ÜRÜN & KATALOG",
    items: [
      { href: "/admin/urunler", label: "Ürünler", icon: AnimatedFlower, permission: "products.view" },
      { href: "/admin/kategoriler", label: "Kategoriler", icon: AnimatedFolder, permission: "categories.view" },
      { href: "/admin/ekstralar", label: "Ekstralar (Addon)", icon: AnimatedPackage, permission: "addons.view" },
    ],
  },
  {
    title: "GÖRÜNÜM & DÜZEN",
    items: [
      { href: "/admin/gorunum/ana-sayfa", label: "Ana Sayfa Vitrini", icon: Layout, permission: "menus.view" },
      { href: "/admin/gorunum/menuler", label: "Menüler (Header & Footer)", icon: AnimatedList, permission: "menus.view" },
      { href: "/admin/cms/bannerlar", label: "Banner & Slaytlar", icon: AnimatedMegaphone, permission: "banners.view" },
    ],
  },
  {
    title: "İÇERİK & CMS",
    items: [
      { href: "/admin/cms/sayfalar", label: "Kurumsal Sayfalar", icon: AnimatedFileText, permission: "cms.view" },
      { href: "/admin/blog", label: "Blog Yazıları", icon: AnimatedBook, permission: "cms.view" },
      { href: "/admin/cms/kart-notlari", label: "Kart Notu Şablonları", icon: AnimatedSparkles, permission: "cms.view" },
      { href: "/admin/icerik/medya", label: "Medya Kütüphanesi", icon: AnimatedImage, permission: "cms.view" },
      { href: "/admin/mesajlar", label: "Gelen İletişim Mesajları", icon: AnimatedMail, permission: "messages.view" },
    ],
  },
  {
    title: "LOJİSTİK & AYARLAR",
    items: [
      { href: "/admin/teslimat-bolgeleri", label: "Teslimat Bölgeleri", icon: AnimatedTruck, permission: "delivery.view" },
      { href: "/admin/teslimat-saatleri", label: "Teslimat Saat Aralıkları", icon: AnimatedClock, permission: "delivery.view" },
      { href: "/admin/ayarlar", label: "Mağaza, Footer & Ödeme", icon: AnimatedSettings, permission: "settings.view" },
    ],
  },
];

export function AdminSidebar({ 
  userName,
  userRole = "ADMIN",
  isSuperAdmin = false,
  permissions = []
}: { 
  userName: string;
  userRole?: string;
  isSuperAdmin?: boolean;
  permissions?: string[];
}) {
  const pathname = usePathname();

  const userContext = {
    role: userRole,
    isSuperAdmin,
    permissions,
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white text-slate-900 shadow-xs">
      {/* Üst Logo & Siteye Git */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Link href="/admin" className="font-heading text-lg font-bold text-slate-900 flex items-center gap-1.5">
          <span>Florist Commerce</span>
          {isSuperAdmin ? (
            <span className="text-[10px] font-black text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Crown className="h-3 w-3 text-amber-700" />
              Süper Admin
            </span>
          ) : (
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              {userRole === "ADMIN" ? "Yönetim" : "Personel"}
            </span>
          )}
        </Link>
        <Link
          href="/"
          target="_blank"
          title="Siteyi Canlı Görüntüle"
          className="al-icon-wrapper text-slate-400 hover:text-emerald-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      {/* Gruplandırılmış Navigasyon */}
      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto p-3 scrollbar-thin">
        {NAV_GROUPS.map((group) => {
          // Gruptaki izinli öğeleri filtrele
          const visibleItems = group.items.filter((item) => {
            if (!item.permission) return true;
            return hasPermission(userContext, item.permission);
          });

          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              <div className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
                {group.title}
              </div>

              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "al-icon-wrapper group flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer",
                        isActive
                          ? "bg-slate-900 text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform group-hover:scale-110",
                          isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-emerald-600"
                        )}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Alt Kullanıcı Kartı & Çıkış */}
      <div className="border-t border-slate-200 p-3 bg-slate-50/50">
        <div className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-slate-200/80 shadow-2xs">
          <div className="min-w-0 pr-2">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-xs font-bold text-slate-900">{userName}</p>
              {isSuperAdmin && (
                <span className="text-[9px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-1 rounded">
                  SA
                </span>
              )}
            </div>
            <p className="text-[10px] font-medium text-slate-400">
              {isSuperAdmin ? "Süper Yönetici" : userRole === "ADMIN" ? "Yönetici" : "Personel"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            title="Güvenli Çıkış Yap"
            className="al-icon-wrapper rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
