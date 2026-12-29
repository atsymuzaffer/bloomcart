import Link from "next/link";
import { FacebookLogo, InstagramLogo, TiktokLogo, WhatsappLogo, XLogo, YoutubeLogo } from "@phosphor-icons/react/ssr";
import { Brand } from "@/components/shared/brand";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import type { PublicSiteSettings } from "@/types/settings";
import type { NavLink } from "@/types/nav";

type FooterLink = Pick<NavLink, "label" | "href">;

const HELP_LINKS: FooterLink[] = [
  { href: "/siparis-takip", label: "Sipariş takibi" },
  { href: "/sss", label: "Sık sorulan sorular" },
  { href: "/iptal-iade", label: "İptal ve iade" },
  { href: "/iletisim", label: "İletişim" },
  { href: "/hatirlatici", label: "Özel gün hatırlatıcısı" },
  { href: "/blog", label: "Çiçek bakımı ve blog" },
];
const COMPANY_LINKS: FooterLink[] = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/kurumsal", label: "Kurumsal siparişler" },
  { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli satış sözleşmesi" },
  { href: "/gizlilik-politikasi", label: "Gizlilik ve KVKK" },
  { href: "/kullanim-sartlari", label: "Kullanım şartları" },
  { href: "/cerez-politikasi", label: "Çerez politikası" },
];

export function SiteFooter({
  settings, categoryLinks, columns, newsletterCoupon,
}: {
  settings: PublicSiteSettings;
  categoryLinks: FooterLink[];
  columns: [FooterLink[], FooterLink[], FooterLink[]];
  newsletterCoupon: boolean;
}) {
  const pick = (custom: FooterLink[], fallback: FooterLink[]) => (custom.length > 0 ? custom : fallback);
  const groups = [
    { title: settings.footerCol1Title || "Kategoriler", links: pick(columns[0], categoryLinks) },
    { title: settings.footerCol2Title || "Yardım", links: pick(columns[1], HELP_LINKS) },
    { title: settings.footerCol3Title || "Kurumsal", links: pick(columns[2], COMPANY_LINKS) },
  ];
  const socials = [
    { name: "Instagram", href: settings.instagramUrl, Icon: InstagramLogo },
    { name: "Facebook", href: settings.facebookUrl, Icon: FacebookLogo },
    { name: "X", href: settings.twitterUrl, Icon: XLogo },
    { name: "YouTube", href: settings.youtubeUrl, Icon: YoutubeLogo },
    { name: "TikTok", href: settings.tiktokUrl, Icon: TiktokLogo },
    { name: "WhatsApp", href: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : null, Icon: WhatsappLogo },
  ].filter((social) => social.href);
  // Elektronik ticaret mevzuatının sitede bulunmasını istediği satıcı bilgileri
  const legal = [
    settings.legalName,
    settings.taxOffice && settings.taxNumber && `${settings.taxOffice} Vergi Dairesi, ${settings.taxNumber}`,
    settings.mersisNo && `MERSİS: ${settings.mersisNo}`,
    settings.kepAddress && `KEP: ${settings.kepAddress}`,
  ].filter(Boolean);

  return (
    <footer className="mt-20 bg-secondary pb-14 lg:pb-0">
      <div className="border-b border-border">
        <div className="container-shop grid gap-6 py-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-heading text-2xl font-semibold">Yeni çiçeklerden ve kampanyalardan haberiniz olsun</h2>
            {newsletterCoupon && <p className="mt-1 text-muted-foreground">Kaydolunca ilk siparişinizde kullanabileceğiniz bir kupon gösteririz.</p>}
          </div>
          <NewsletterForm />
        </div>
      </div>

      <div className="container-shop grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Brand name={settings.siteName} logoUrl={settings.footerLogoUrl ?? settings.logoUrl} />
          {settings.footerAboutText && <p className="max-w-sm text-muted-foreground">{settings.footerAboutText}</p>}
          <address className="space-y-1 not-italic">
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="block font-semibold underline-offset-4 hover:underline">{settings.phone}</a>
            <a href={`mailto:${settings.email}`} className="block underline-offset-4 hover:underline">{settings.email}</a>
            <p className="max-w-xs text-muted-foreground">{settings.address}</p>
            {settings.workingHours && <p className="text-muted-foreground">{settings.workingHours}</p>}
          </address>
          {socials.length > 0 && (
            <ul className="-ml-2.5 flex gap-1">
              {socials.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a href={href!} target="_blank" rel="noreferrer" aria-label={name} className="grid size-11 place-items-center rounded-full hover:bg-white"><Icon className="size-6" /></a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="font-heading text-lg font-semibold">{group.title}</h2>
            <ul className="mt-3">
              {group.links.map((link) => (
                <li key={link.href + link.label}><Link href={link.href} className="inline-block py-1.5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container-shop flex flex-col gap-3 py-6 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p>© {new Date().getFullYear()} {settings.footerCopyrightText || `${settings.companyName}. Tüm hakları saklıdır.`}</p>
            {legal.length > 0 && <p className="mt-1">{legal.join(", ")}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {settings.footerPaymentMethodsText && <span>{settings.footerPaymentMethodsText}</span>}
            {settings.footerSecurityText && <span>{settings.footerSecurityText}</span>}
          </div>
        </div>
      </div>
    </footer>
  );
}
