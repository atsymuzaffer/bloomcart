"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { clearClientData } from "@/lib/client-data";

const LINKS = [
  { href: "/hesabim", label: "Özet" },
  { href: "/hesabim/siparislerim", label: "Siparişlerim" },
  { href: "/hesabim/adreslerim", label: "Adreslerim" },
  { href: "/hatirlatici", label: "Özel günlerim" },
  { href: "/hesabim/kuponlar", label: "Kuponlarım" },
  { href: "/hesabim/degerlendirmeler", label: "Değerlendirmelerim" },
  { href: "/hesabim/mesajlar", label: "Mesajlarım" },
  { href: "/hesabim/uyelik-bilgileri", label: "Üyelik bilgilerim" },
];

export function AccountNav() {
  const pathname = usePathname();
  const item = "block whitespace-nowrap rounded-full px-4 py-2.5 font-medium hover:bg-secondary aria-[current=page]:bg-primary aria-[current=page]:text-white";
  return (
    <nav aria-label="Hesap" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={item}>{link.label}</Link>
      ))}
      <button type="button" className={`${item} text-left`} onClick={() => { clearClientData(); signOut({ callbackUrl: "/" }); }}>Çıkış yap</button>
    </nav>
  );
}
