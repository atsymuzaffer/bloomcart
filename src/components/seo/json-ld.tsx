import { siteUrl } from "@/lib/site";

export function OrganizationJsonLd({
  siteName = "Florist Commerce",
  url = siteUrl,
  logo = `${siteUrl}/icon.svg`,
  phone = "+1 (555) 000-0000",
}: {
  siteName?: string;
  url?: string;
  logo?: string | null;
  phone?: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: siteName,
    url,
    logo: logo || undefined,
    telephone: phone,
    priceRange: "₺₺",
    address: {
      "@type": "PostalAddress",
      addressCountry: "TR",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:30",
        closes: "22:00",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function ProductJsonLd({
  name,
  description,
  images = [],
  price,
  sku,
  url,
  ratingValue,
  reviewCount,
  inStock = true,
}: {
  name: string;
  description: string;
  images: string[];
  price: number;
  sku?: string | null;
  url: string;
  ratingValue?: number;
  reviewCount?: number;
  inStock?: boolean;
}) {
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: images.length > 0 ? images : undefined,
    sku: sku || undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "TRY",
      price: price.toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  if (ratingValue && reviewCount && reviewCount > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: ratingValue.toFixed(1),
      reviewCount: reviewCount,
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
