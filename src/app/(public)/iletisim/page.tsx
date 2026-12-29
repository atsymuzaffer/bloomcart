import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";
import { getPublicSiteSettings } from "@/lib/data/settings";

export const metadata: Metadata = { title: "İletişim", description: "Telefon, adres, çalışma saatleri ve mesaj formu." };

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();
  const link = "underline underline-offset-4 hover:text-primary";
  return (
    <div className="container-shop grid gap-12 py-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-16">
      <div>
        <h1 className="font-heading text-4xl font-semibold lg:text-5xl">Bize ulaşın</h1>
        <p className="mt-3 text-lg text-muted-foreground">Bugünkü bir teslimat için en hızlısı telefonla aramak.</p>
        <dl className="mt-8 space-y-5 text-lg [&_dt]:text-sm [&_dt]:text-muted-foreground">
          {settings.phone && <div><dt>Telefon</dt><dd><a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className={link}>{settings.phone}</a></dd></div>}
          {settings.email && <div><dt>E-posta</dt><dd><a href={`mailto:${settings.email}`} className={link}>{settings.email}</a></dd></div>}
          {settings.workingHours && <div><dt>Çalışma saatleri</dt><dd>{settings.workingHours}</dd></div>}
          {settings.address && <div><dt>Adres</dt><dd><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noopener noreferrer" className={link}>{settings.address}</a></dd></div>}
          {settings.legalName && <div><dt>Ticari unvan</dt><dd>{settings.legalName}</dd></div>}
        </dl>
      </div>
      <ContactForm />
    </div>
  );
}
