"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Article, ArrowSquareOut, Buildings, ChartLine, ChatsCircle, ClipboardText, Clock, EnvelopeSimple, Flower,
  Folder, Gear, Gift, House, Image as ImageIcon, List, Notebook, Package, PaintBrush, ShieldCheck, SignOut, Star, Ticket, Truck, Users, Warehouse,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { hasPermission, type PermissionHolder } from "@/lib/constants/permissions";

const GROUPS: { title: string; items: { href: string; label: string; icon: Icon; permission?: string; badge?: "requests" | "messages" | "reviews" }[] }[] = [
  {
    title: "Satış",
    items: [
      { href: "/admin", label: "Bugün", icon: House },
      { href: "/admin/siparisler", label: "Siparişler", icon: Package, permission: "orders.view", badge: "requests" },
      { href: "/admin/musteriler", label: "Müşteriler", icon: Users, permission: "customers.view" },
      { href: "/admin/kurumsal-talepler", label: "Kurumsal talepler", icon: Buildings, permission: "marketing.view" },
      { href: "/admin/raporlar", label: "Raporlar", icon: ChartLine, permission: "reports.view" },
    ],
  },
  {
    title: "Ürünler",
    items: [
      { href: "/admin/urunler", label: "Ürünler", icon: Flower, permission: "products.view" },
      { href: "/admin/stok", label: "Stok", icon: Warehouse, permission: "products.view" },
      { href: "/admin/kategoriler", label: "Kategoriler", icon: Folder, permission: "categories.view" },
      { href: "/admin/ekstralar", label: "Ekstralar", icon: Gift, permission: "addons.view" },
      { href: "/admin/yorumlar", label: "Yorumlar", icon: Star, permission: "reviews.view", badge: "reviews" },
    ],
  },
  {
    title: "İletişim",
    items: [
      { href: "/admin/mesajlar", label: "Mesajlar", icon: ChatsCircle, permission: "messages.view", badge: "messages" },
      { href: "/admin/kuponlar", label: "Kuponlar", icon: Ticket, permission: "coupons.view" },
      { href: "/admin/bulten", label: "E-posta listesi", icon: EnvelopeSimple, permission: "marketing.view" },
    ],
  },
  {
    title: "Mağaza görünümü",
    items: [
      { href: "/admin/gorunum/ana-sayfa", label: "Ana sayfa", icon: PaintBrush, permission: "menus.view" },
      { href: "/admin/gorunum/menuler", label: "Menüler", icon: List, permission: "menus.view" },
      { href: "/admin/cms/bannerlar", label: "Bannerlar", icon: ImageIcon, permission: "banners.view" },
      { href: "/admin/cms/sayfalar", label: "Sayfalar", icon: Article, permission: "cms.view" },
      { href: "/admin/blog", label: "Blog", icon: Notebook, permission: "cms.view" },
      { href: "/admin/cms/kart-notlari", label: "Kart notu önerileri", icon: ClipboardText, permission: "cms.view" },
      { href: "/admin/icerik/medya", label: "Görseller", icon: ImageIcon, permission: "cms.view" },
    ],
  },
  {
    title: "Ayarlar",
    items: [
      { href: "/admin/teslimat-bolgeleri", label: "Teslimat bölgeleri", icon: Truck, permission: "delivery.view" },
      { href: "/admin/teslimat-saatleri", label: "Teslimat saatleri", icon: Clock, permission: "delivery.view" },
      { href: "/admin/ayarlar", label: "Mağaza ayarları", icon: Gear, permission: "settings.view" },
      { href: "/admin/yoneticiler", label: "Ekip ve yetkiler", icon: ShieldCheck, permission: "admins.manage" },
      { href: "/admin/islem-gecmisi", label: "İşlem geçmişi", icon: ClipboardText, permission: "audit.view" },
    ],
  },
];

export interface AdminBadges { requests: number; messages: number; reviews: number }
interface NavProps { user: PermissionHolder & { name: string }; badges: AdminBadges }

function NavContent({ user, badges, onNavigate }: NavProps & { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Yönetim" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {GROUPS.map((group) => {
          const items = group.items.filter((item) => !item.permission || hasPermission(user, item.permission));
          if (items.length === 0) return null;
          return (
            <div key={group.title}>
              <p className="mb-1 px-3 text-sm text-muted-foreground">{group.title}</p>
              <ul className="space-y-0.5">
                {items.map(({ href, label, icon: ItemIcon, badge }) => {
                  const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
                  const count = badge ? badges[badge] : 0;
                  return (
                    <li key={href}>
                      <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className="flex items-center gap-3 rounded-lg px-3 py-2 font-medium text-foreground hover:bg-secondary aria-[current=page]:bg-emerald-50 aria-[current=page]:text-primary">
                        <ItemIcon className="size-5 shrink-0" />
                        <span className="flex-1">{label}</span>
                        {count > 0 && <span className="rounded-full bg-accent px-2 text-sm font-semibold text-white tabular-nums">{count}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="flex items-center gap-2 border-t border-border p-3">
        <div className="min-w-0 flex-1 px-3">
          <p className="truncate font-medium">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.isSuperAdmin ? "Süper yönetici" : user.role === "ADMIN" ? "Yönetici" : "Personel"}</p>
        </div>
        <button type="button" aria-label="Çıkış yap" title="Çıkış yap" onClick={() => signOut({ callbackUrl: "/admin/login" })} className="grid size-10 place-items-center rounded-full hover:bg-secondary"><SignOut className="size-5" /></button>
      </div>
    </>
  );
}

export function AdminSidebar({ siteName, ...props }: NavProps & { siteName: string }) {
  const [open, setOpen] = useState(false);
  const store = (
    <Link href="/" target="_blank" className="flex min-w-0 items-center gap-2 font-heading text-lg font-semibold">
      <span className="truncate">{siteName}</span><ArrowSquareOut className="size-4 shrink-0 text-muted-foreground" /><span className="sr-only">(yeni sekmede aç)</span>
    </Link>
  );
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-white lg:flex print:hidden">
        <div className="flex h-16 shrink-0 items-center border-b border-border px-6">{store}</div>
        <NavContent {...props} />
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-white px-4 lg:hidden print:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Menüyü aç"><List className="size-6" /></Button></SheetTrigger>
          <SheetContent side="left" className="gap-0 p-0 text-base">
            <SheetTitle className="flex h-14 items-center border-b border-border px-6">{siteName}</SheetTitle>
            <NavContent {...props} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        {store}
      </header>
    </>
  );
}
