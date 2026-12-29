import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/home/section-heading";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductJsonLd } from "@/components/seo/json-ld";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ProductGrid } from "@/components/shared/product-card";
import { Rating } from "@/components/shared/rating";
import { getAddonsForProduct, getProductBySlug, getRelatedProducts, maskName, toVariantOption } from "@/lib/data/catalog";
import { formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product || !product.isActive) return {};
  const description = product.seoDescription || product.description.slice(0, 160);
  const title = product.seoTitle || product.name;
  return {
    title,
    description,
    alternates: { canonical: `/urun/${product.slug}` },
    openGraph: { title, description, images: product.images.slice(0, 1).map((image) => image.url) },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product || !product.isActive || product.variants.length === 0) notFound();

  const { category } = product;
  const path = [category.parent?.parent, category.parent, category].filter((c) => !!c);
  const [addons, related] = await Promise.all([
    getAddonsForProduct(product.id, path.map((c) => c.id)),
    getRelatedProducts(product.categoryId, product.id),
  ]);
  const variants = product.variants.map(toVariantOption);

  return (
    <div className="container-shop">
      <ProductJsonLd
        name={product.name}
        description={product.description}
        images={product.images.map((image) => image.url)}
        prices={variants.map((v) => v.price)}
        sku={product.sku}
        slug={product.slug}
        rating={Number(product.avgRating)}
        reviewCount={product.reviewCount}
        inStock={variants.some((v) => v.stock > 0)}
      />
      <Breadcrumb items={[...path.map((c) => ({ name: c.name, href: `/kategori/${c.slug}` })), { name: product.name, href: `/urun/${product.slug}` }]} />
      <ProductDetail
        key={product.id}
        product={{
          slug: product.slug,
          name: product.name,
          description: product.description,
          compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
          images: product.images.map(({ url, alt }) => ({ url, alt })),
          variants,
          rating: Number(product.avgRating),
          reviewCount: product.reviewCount,
          addons,
        }}
      />

      <div className="mt-16 grid gap-10 border-t border-border pt-10 lg:grid-cols-2 lg:gap-14">
        <section>
          <h2 className="font-heading text-2xl font-semibold">Bakımı</h2>
          <p className="mt-3 max-w-prose whitespace-pre-line text-lg leading-relaxed text-slate-700">
            {product.careInstructions || "Çiçeklerinizi serin bir yerde, doğrudan güneşten uzak tutun ve suyunu düzenli değiştirin."}
          </p>
        </section>
        <section>
          <h2 className="font-heading text-2xl font-semibold">Bilmeniz gerekenler</h2>
          <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-lg leading-relaxed text-slate-700">
            <li>Çiçekler doğal olduğu için renk ve açılma durumu görselden küçük farklar gösterebilir.</li>
            <li>Siparişten sonra 15 dakika içinde kart notunuzu değiştirebilirsiniz.</li>
            <li>Teslimatın her adımını sipariş takip sayfasından izleyebilirsiniz.</li>
          </ul>
        </section>
      </div>

      {product.reviews.length > 0 && (
        <section id="yorumlar" className="mt-16 scroll-mt-40 border-t border-border pt-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h2 className="font-heading text-2xl font-semibold">Alanların yorumları</h2>
            <Rating value={Number(product.avgRating)} count={product.reviewCount} />
          </div>
          <ul className="mt-6 grid gap-8 md:grid-cols-2">
            {product.reviews.map((review) => (
              <li key={review.id}>
                <Rating value={review.rating} />
                {review.comment && <p className="mt-2 text-lg leading-relaxed">{review.comment}</p>}
                <p className="mt-2 text-muted-foreground">{maskName(review.user.name)}, {formatDate(review.createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading title="Bunlara da bakın" href={`/kategori/${category.slug}`} />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
