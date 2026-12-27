import Link from "next/link";
import { auth } from "@/lib/auth";
import {
  Package,
  MapPin,
  Heart,
  Tag,
  Star,
  Bell,
  User,
  ChatCircleDots,
} from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Hesabım | Florist Commerce",
};

export default async function AccountPage() {
  const session = await auth();

  const links = [
    {
      href: "/hesabim/siparislerim",
      label: "Siparişlerim",
      description: "Geçmiş ve devam eden siparişlerinizi görüntüleyin.",
      icon: Package,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      href: "/hesabim/kuponlar",
      label: "Kuponlarım",
      description: "Tanımlı indirim ve hediye kuponlarınızı inceleyin.",
      icon: Tag,
      color: "bg-amber-50 text-amber-700",
    },
    {
      href: "/hesabim/degerlendirmeler",
      label: "Değerlendirmelerim",
      description: "Teslim edilen siparişlerinizi puanlayın ve yorumlayın.",
      icon: Star,
      color: "bg-purple-50 text-purple-700",
    },
    {
      href: "/favoriler",
      label: "Favorilerim",
      description: "Beğendiğiniz çiçekleri tek yerde toplayın.",
      icon: Heart,
      color: "bg-rose-50 text-rose-600",
    },
    {
      href: "/hatirlatici",
      label: "Hatırlatma Servisi",
      description: "Özel günleri kaydedin, %15 indirimle hatırlatalım.",
      icon: Bell,
      color: "bg-blue-50 text-blue-700",
    },
    {
      href: "/hesabim/uyelik-bilgileri",
      label: "Üyelik Bilgilerim",
      description: "Kişisel bilgilerinizi ve şifrenizi güncelleyin.",
      icon: User,
      color: "bg-slate-100 text-slate-700",
    },
    {
      href: "/hesabim/adreslerim",
      label: "Kayıtlı Adreslerim",
      description: "Hızlı sipariş için teslimat adreslerinizi yönetin.",
      icon: MapPin,
      color: "bg-teal-50 text-teal-700",
    },
    {
      href: "/hesabim/mesajlar",
      label: "Mesaj ve Taleplerim",
      description: "Müşteri hizmetleri ile yaptığınız yazışmalar.",
      icon: ChatCircleDots,
      color: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-slate-900">Hesabım</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hoş geldiniz, <strong className="text-slate-800">{session?.user?.name ?? session?.user?.email ?? "Değerli Müşterimiz"}</strong>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:border-emerald-300 hover:shadow-md group"
          >
            <div className="flex items-center gap-3.5 mb-3">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${link.color} transition-transform group-hover:scale-105`}>
                <link.icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 group-hover:text-emerald-800 transition-colors">
                {link.label}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {link.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
