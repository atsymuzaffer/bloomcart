import { siteUrl } from "@/lib/site";
import type { PublicSiteSettings } from "@/types/settings";

/** "<" kaçırılır; ürün adına yazılan "</script>" sayfadan taşamaz. */
function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

const absolute = (url: string) => new URL(url, siteUrl).toString();

export function OrganizationJsonLd({ settings }: { settings: PublicSiteSettings }) {
  const socials = [settings.instagramUrl, settings.facebookUrl, settings.twitterUrl, settings.youtubeUrl, settings.tiktokUrl];
  return (
    <JsonLd
      data={{
        "@type": "Florist",
        name: settings.siteName,
        url: siteUrl,
        logo: absolute(settings.logoUrl || "/icon.svg"),
        telephone: settings.phone,
        email: settings.email,
        address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "TR" },
        sameAs: socials.filter(Boolean),
      }}
    />
  );
}

export function ProductJsonLd({
  name, description, images, prices, sku, slug, rating, reviewCount, inStock,
}: {
  name: string;
  description: string;
  images: string[];
  prices: number[];
  sku?: string | null;
  slug: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
}) {
  const url = `${siteUrl}/urun/${slug}`;
  const availability = `https://schema.org/${inStock ? "InStock" : "OutOfStock"}`;
  const low = Math.min(...prices);
  return (
    <JsonLd
      data={{
        "@type": "Product",
        name,
        description,
        image: images.map(absolute),
        ...(sku ? { sku } : {}),
        offers:
          prices.length > 1
            ? { "@type": "AggregateOffer", url, priceCurrency: "TRY", lowPrice: low.toFixed(2), highPrice: Math.max(...prices).toFixed(2), offerCount: prices.length, availability }
            : { "@type": "Offer", url, priceCurrency: "TRY", price: low.toFixed(2), availability },
        ...(reviewCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.toFixed(1), reviewCount } } : {}),
      }}
    />
  );
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; href: string }[] }) {
  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem", position: index + 1, name: item.name, item: absolute(item.href),
        })),
      }}
    />
  );
}

export function FaqJsonLd({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <JsonLd
      data={{
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
          "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }}
    />
  );
}
