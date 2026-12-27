import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/shared/product-grid";
import type { ProductCardData } from "@/components/shared/product-card";

const CAMPAIGNS: Record<
  string,
  { title: string; subtitle: string; image: string; occasionTag: string }
> = {
  "sevgililer-gunu": {
    title: "Sevgililer Günü Koleksiyonu",
    subtitle: "Aşkınızı en taze güllerle anlatın.",
    image: "/images/placeholder.svg",
    occasionTag: "sevgililer-gunu",
  },
  "dogum-gunu": {
    title: "Doğum Günü Koleksiyonu",
    subtitle: "Sevdiklerinizin gününü rengarenk çiçeklerle kutlayın.",
    image: "/images/placeholder.svg",
    occasionTag: "dogum-gunu",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const campaign = CAMPAIGNS[slug];
  if (!campaign) return {};
  return { title: `${campaign.title} | Florist Commerce`, description: campaign.subtitle };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = CAMPAIGNS[slug];
  if (!campaign) notFound();

  const products = await prisma.product.findMany({
    where: { isActive: true, occasionTags: { has: campaign.occasionTag } },
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      variants: { orderBy: { price: "asc" }, take: 1 },
    },
  });

  const cardData: ProductCardData[] = products
    .filter((p) => p.variants.length > 0)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      price: Number(p.variants[0].price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      image: p.images[0]?.url ?? null,
      variantId: p.variants[0].id,
      variantLabel: p.variants[0].label ?? p.variants[0].size,
    }));

  return (
    <div>
      <div className="relative flex h-72 items-end overflow-hidden sm:h-96">
        <Image
          src={campaign.image}
          alt={campaign.title}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <h1 className="font-heading text-3xl font-semibold text-white sm:text-5xl">
            {campaign.title}
          </h1>
          <p className="mt-2 max-w-md text-white/90">{campaign.subtitle}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {cardData.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
            Bu kampanya için ürünler yakında eklenecek.
          </div>
        ) : (
          <ProductGrid products={cardData} />
        )}
      </div>
    </div>
  );
}
