import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Figtree } from "next/font/google";
import { Providers } from "@/components/providers";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
import { getPublicSiteSettings } from "@/lib/data/settings";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const body = Figtree({ variable: "--font-body", subsets: ["latin", "latin-ext"], display: "swap" });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin", "latin-ext"], display: "swap" });
// Yalnızca hediye kartının el yazısı için
const handwriting = Caveat({ variable: "--font-handwriting", subsets: ["latin", "latin-ext"], display: "swap" });

// Mağaza ayarları her istekte veritabanından okunur; derleme veritabanı istemez
export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const title = settings.metaTitle || `${settings.siteName} | Çiçek siparişi`;
  const description =
    settings.metaDescription ||
    "Buket, gül, orkide ve saksı çiçekleri. Kart notunuzu yazın, teslimat gününü ve saatini seçin.";
  const images = settings.ogImageUrl ? [settings.ogImageUrl] : undefined;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${settings.siteName}` },
    description,
    openGraph: { type: "website", locale: "tr_TR", siteName: settings.siteName, title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary" },
    ...(settings.faviconUrl ? { icons: { icon: settings.faviconUrl } } : {}),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getPublicSiteSettings();
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${body.variable} ${display.variable} ${handwriting.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <OrganizationJsonLd settings={settings} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
