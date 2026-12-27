import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

import { OrganizationJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Florist Commerce | Taze Çiçek & Hediye Siparişi",
    template: "%s | Florist Commerce",
  },
  description:
    "Aynı gün teslimat garantili, taze ve özenle hazırlanmış premium çiçek buketleri, aranjmanlar ve hediyeler.",
  keywords: [
    "çiçek siparişi",
    "aynı gün teslimat çiçek",
    "hediye çiçek",
    "gül buketi",
    "orkide",
    "doğum günü çiçeği",
    "istanbul çiçekçi",
  ],
  authors: [{ name: "Florist Commerce" }],
  creator: "Florist Commerce",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "Florist Commerce",
    title: "Florist Commerce | Taze Çiçek & Hediye Siparişi",
    description:
      "Aynı gün teslimat garantili, taze ve özenle hazırlanmış premium çiçek buketleri.",
    images: [
      {
        url: "/images/placeholder.svg",
        width: 1200,
        height: 630,
        alt: "Florist Commerce Çiçek Siparişi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Florist Commerce | Taze Çiçek & Hediye Siparişi",
    description:
      "Aynı gün teslimat garantili, taze ve özenle hazırlanmış premium çiçek buketleri.",
    images: ["/images/placeholder.svg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <OrganizationJsonLd />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
