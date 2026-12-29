"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Heart, House, ShoppingBag, SquaresFour, User } from "@phosphor-icons/react/ssr";
import { useFavorites } from "@/components/shared/favorites-provider";
import { cn } from "@/lib/utils";

/** Telefonda alt gezinme çubuğu. Ürün ve ödeme sayfalarında kendi satın alma çubuğu olduğu için gizlenir. */
export function MobileTabBar({ openMenu, cartCount }: { openMenu: () => void; cartCount: number }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { favorites } = useFavorites();
  if (/^\/(urun|checkout|sepet)/.test(pathname)) return null;

  const item = "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium";
  const count = "absolute left-1/2 top-1 ml-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.6875rem] font-bold text-white";
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href)) && "text-primary";
  return (
    <nav aria-label="Alt menü" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <Link href="/" className={cn(item, active("/"))}><House className="size-6" /> Ana sayfa</Link>
      <button type="button" onClick={openMenu} className={item}><SquaresFour className="size-6" /> Kategoriler</button>
      <Link href="/sepet" className={item}>
        <ShoppingBag className="size-6" /> Sepet
        {cartCount > 0 && <span className={cn(count, "bg-primary")}>{cartCount}</span>}
      </Link>
      <Link href="/favoriler" className={cn(item, active("/favoriler"))}>
        <Heart className="size-6" /> Favoriler
        {favorites.length > 0 && <span className={cn(count, "bg-accent")}>{favorites.length}</span>}
      </Link>
      <Link href={session?.user ? "/hesabim" : "/giris"} className={cn(item, active("/hesabim"))}><User className="size-6" /> Hesabım</Link>
    </nav>
  );
}
