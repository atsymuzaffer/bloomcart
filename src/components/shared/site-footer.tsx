import Link from "next/link";
import Image from "next/image";
import {
  Flower,
  InstagramLogo,
  FacebookLogo,
  XLogo,
  YoutubeLogo,
  TiktokLogo,
  WhatsappLogo,
  Phone,
  EnvelopeSimple,
  Lock,
} from "@phosphor-icons/react/ssr";

export interface FooterSettings {
  siteName?: string;
  companyName?: string;
  logoUrl?: string | null;
  footerLogoUrl?: string | null;
  phone?: string;
  whatsapp?: string | null;
  email?: string;
  address?: string;
  footerAboutText?: string | null;
  footerCopyrightText?: string | null;
  footerSecurityText?: string | null;
  footerPaymentMethodsText?: string | null;
  footerCol1Title?: string | null;
  footerCol2Title?: string | null;
  footerCol3Title?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
}

export function SiteFooter({ 
  settings,
  footer1 = [],
  footer2 = [],
  footer3 = [],
}: { 
  settings?: FooterSettings | null;
  footer1?: any[];
  footer2?: any[];
  footer3?: any[];
}) {
  const companyName = settings?.companyName || "Example Florist";
  const phone = settings?.phone || "+1 (555) 000-0000";
  const email = settings?.email || "hello@example.com";
  const address = settings?.address || "Kadıköy / İstanbul";

  const col1Title = settings?.footerCol1Title || "Kategoriler";
  const col2Title = settings?.footerCol2Title || "Müşteri Hizmetleri";
  const col3Title = settings?.footerCol3Title || "Kurumsal";

  const columns = [];
  
  if (footer1.length > 0) columns.push({ title: col1Title, links: footer1 });
  else columns.push({
    title: col1Title,
    links: [
      { href: "/kategori/tum-cicekler", label: "Tüm Çiçekler" },
      { href: "/kategori/guller", label: "Taze Güller" },
      { href: "/kategori/orkideler", label: "Zarif Orkideler" },
      { href: "/kategori/buketler", label: "Tasarım Buketler" },
      { href: "/kategori/saksi-cicekleri", label: "Saksı Bitkileri" },
    ],
  });

  if (footer2.length > 0) columns.push({ title: col2Title, links: footer2 });
  else columns.push({
    title: col2Title,
    links: [
      { href: "/siparis-takip", label: "Sipariş Takibi" },
      { href: "/hatirlatici", label: "Özel Gün Hatırlatıcı" },
      { href: "/blog", label: "Çiçek & Bakım Blogu" },
      { href: "/sss", label: "Sıkça Sorulan Sorular" },
      { href: "/iletisim", label: "İletişim & Destek" },
      { href: "/iptal-iade", label: "İptal ve İade" },
    ],
  });

  if (footer3.length > 0) columns.push({ title: col3Title, links: footer3 });
  else columns.push({
    title: "Kurumsal",
    links: [
      { href: "/hakkimizda", label: "Hakkımızda" },
      { href: "/kurumsal", label: "Kurumsal Çözümler" },
      { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
      { href: "/gizlilik-politikasi", label: "Gizlilik Politikası" },
      { href: "/cerez-politikasi", label: "Çerez Politikası" },
    ],
  });

  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-800">
      {/* Marka, İletişim, Link Kolonları */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">

        {/* Marka & İletişim */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="inline-block">
            {settings?.footerLogoUrl || settings?.logoUrl ? (
              <div className="relative h-10 w-44">
                <Image
                  src={settings.footerLogoUrl || settings.logoUrl!}
                  alt={settings?.siteName || "Florist Commerce"}
                  fill
                  unoptimized
                  className="object-contain object-left"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                  <Flower className="h-5 w-5" />
                </div>
                <span className="font-heading text-2xl font-bold tracking-tight text-slate-900">
                  {settings?.siteName || "Florist Commerce"}
                </span>
              </div>
            )}
          </Link>
          <p className="max-w-xs text-xs text-slate-500 leading-relaxed">
            {settings?.footerAboutText || "Sevdiklerinize en taze duyguları, usta floristlerin hazırladığı butik çiçek aranjmanları ve aynı gün teslimat güvencesiyle ulaştırıyoruz."}
          </p>

          <div className="space-y-2 pt-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{phone} (Haftanın 7 Günü)</span>
            </div>
            <div className="flex items-center gap-2">
              <EnvelopeSimple className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{email}</span>
            </div>
          </div>

          {/* Sosyal Medya İkonları */}
          <div className="flex items-center gap-2 pt-2">
            {settings?.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="h-8 w-8 rounded-md bg-slate-200 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
              >
                <InstagramLogo className="h-4 w-4" />
              </a>
            )}
            {settings?.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="h-8 w-8 rounded-md bg-slate-200 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
              >
                <FacebookLogo className="h-4 w-4" />
              </a>
            )}
            {settings?.twitterUrl && (
              <a
                href={settings.twitterUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="X (Twitter)"
                className="h-8 w-8 rounded-md bg-slate-200 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
              >
                <XLogo className="h-4 w-4" />
              </a>
            )}
            {settings?.youtubeUrl && (
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="h-8 w-8 rounded-md bg-slate-200 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
              >
                <YoutubeLogo className="h-4 w-4" />
              </a>
            )}
            {settings?.tiktokUrl && (
              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="h-8 w-8 rounded-md bg-slate-200 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
              >
                <TiktokLogo className="h-4 w-4" />
              </a>
            )}
            {settings?.whatsapp && (
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="h-8 w-8 rounded-md bg-slate-200 hover:bg-emerald-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
              >
                <WhatsappLogo className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Link Kolonları */}
        {columns.map((column, idx) => (
          <div key={idx} className="flex flex-col gap-4">
            <h4 className="font-semibold text-sm uppercase tracking-wider text-slate-900">
              {column.title}
            </h4>
            <ul className="flex flex-col gap-2.5">
              {column.links.map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-xs text-slate-500 hover:text-emerald-700 transition-colors inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* 3. Alt Telif & Güvenli Ödeme */}
      <div className="border-t border-slate-200 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} {settings?.footerCopyrightText || `${companyName}. Tüm hakları saklıdır.`}
          </div>
          <div className="flex items-center gap-3 text-slate-400 text-xs">
            <span className="flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              {settings?.footerSecurityText || "256-Bit SSL Güvenli Ödeme"}
            </span>
            <span>•</span>
            <span>{settings?.footerPaymentMethodsText || "MasterCard / Visa / Troy / İyzico"}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}


