import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";
import { Rating } from "@/components/shared/rating";
import { ProductGrid } from "@/components/shared/product-card";
import type { ProductCardData, getApprovedReviews } from "@/lib/data/catalog";
import { plainText } from "@/lib/content";
import { formatCurrency, formatDate } from "@/lib/format";
import { normalizeHref } from "@/lib/nav";
import { cn } from "@/lib/utils";

interface CategoryTile {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  bannerImage?: string | null;
}

/** Kemer biçimli kategori görselleri. */
export function CategoryRow({ title, categories }: { title?: string | null; categories: CategoryTile[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="container-shop">
      <SectionHeading title={title || "Kategoriler"} href="/cicekler" />
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:gap-6">
        {categories.map((category) => (
          <li key={category.id} className="w-36 shrink-0 snap-start sm:w-44 lg:w-auto lg:flex-1">
            <Link href={`/kategori/${category.slug}`} className="group block">
              <span className="relative block aspect-3/4 overflow-hidden rounded-b-xl rounded-t-full bg-mist">
                {category.image && <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 290px, 176px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />}
              </span>
              <span className="mt-3 block text-center text-base font-semibold lg:text-lg">{category.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface BannerData {
  id: string;
  title: string;
  subtitle: string | null;
  desktopImage: string;
  mobileImage: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
}

export function CampaignBanners({ banners }: { banners: BannerData[] }) {
  if (banners.length === 0) return null;
  return (
    <section aria-label="Kampanyalar" className={cn("container-shop grid gap-4 lg:gap-6", banners.length > 1 && "md:grid-cols-2")}>
      {banners.map((banner) => (
        <Link key={banner.id} href={normalizeHref(banner.buttonUrl || "/cicekler")} className="group relative flex min-h-64 items-end overflow-hidden rounded-2xl bg-mist sm:min-h-72">
          <Image src={banner.desktopImage} alt="" fill sizes={banners.length > 1 ? "(min-width: 768px) 50vw, 100vw" : "100vw"} className={cn("object-cover object-right", banner.mobileImage && "max-md:hidden")} />
          {banner.mobileImage && <Image src={banner.mobileImage} alt="" fill sizes="100vw" className="object-cover md:hidden" />}
          <span className="relative m-4 max-w-[17rem] rounded-xl bg-white p-5">
            <span className="block font-heading text-xl font-semibold leading-tight">{banner.title}</span>
            {banner.subtitle && <span className="mt-1.5 block text-muted-foreground">{banner.subtitle}</span>}
            {banner.buttonText && <span className="mt-3 block font-semibold text-primary underline-offset-4 group-hover:underline">{banner.buttonText}</span>}
          </span>
        </Link>
      ))}
    </section>
  );
}

export function CategoryPromos({ title, categories }: { title?: string | null; categories: CategoryTile[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="container-shop">
      <SectionHeading title={title || "Öne çıkan kategoriler"} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:gap-6">
        {categories.map((category) => {
          const image = category.bannerImage || category.image;
          return (
            <li key={category.id}>
              <Link href={`/kategori/${category.slug}`} className="group relative flex aspect-2/1 items-end overflow-hidden rounded-2xl bg-mist">
                {image && <Image src={image} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />}
                <span className="relative m-4 rounded-full bg-white px-5 py-2.5 font-semibold">{category.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ProductShelf({ title, subtitle, products }: { title?: string | null; subtitle?: string | null; products: ProductCardData[] }) {
  if (products.length === 0) return null;
  return (
    <section className="container-shop">
      <SectionHeading title={title || "Çok sevilenler"} subtitle={subtitle} href="/cicekler" />
      <ProductGrid products={products} />
    </section>
  );
}

/** Yalnızca ayarlardan ve teslimat bölgelerinden doğrulanabilen bilgileri gösterir. */
export function DeliveryFacts({ cutoff, zoneCount, freeShippingThreshold, slotCount }: { cutoff: string | null; zoneCount: number; freeShippingThreshold: number; slotCount: number }) {
  const facts = [
    cutoff && { title: "Aynı gün teslimat", text: `En geç son sipariş saati ${cutoff}. İlçenizi seçince bölgenizin kesin saatini görürsünüz.` },
    slotCount > 1 && { title: `${slotCount} teslimat aralığı`, text: "Çiçeğin sabah mı akşam mı gideceğine siz karar verin." },
    freeShippingThreshold > 0
      ? { title: "Ücretsiz teslimat", text: `${formatCurrency(freeShippingThreshold)} ve üzeri siparişlerde teslimat ücreti almıyoruz.` }
      : zoneCount > 0 && { title: "Net teslimat ücreti", text: "Ücreti ilçenizi seçtiğiniz anda görürsünüz, sonradan değişmez." },
    { title: "Kart notu düzeltme", text: "Siparişten sonra ilk 15 dakika içinde kart notunuzu değiştirebilirsiniz." },
  ].filter((fact) => !!fact);
  return (
    <section aria-label="Teslimat bilgileri" className="container-shop">
      <dl className="grid gap-x-8 gap-y-6 border-y border-border py-8 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {facts.map((fact) => (
          <div key={fact.title}>
            <dt className="font-heading text-lg font-semibold">{fact.title}</dt>
            <dd className="mt-1 text-muted-foreground">{fact.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CustomerReviews({ title, reviews }: { title?: string | null; reviews: Awaited<ReturnType<typeof getApprovedReviews>> }) {
  if (reviews.length === 0) return null;
  return (
    <section className="container-shop">
      <SectionHeading title={title || "Çiçeği alanlar ne dedi?"} subtitle="Yalnızca teslim edilmiş siparişlerin sahipleri yorum yazabilir." />
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id} className="border-t border-border pt-5">
            <Rating value={review.rating} />
            <blockquote className="mt-3 text-lg leading-relaxed">{review.comment}</blockquote>
            <p className="mt-3 text-muted-foreground">
              {review.userName}, <Link href={`/urun/${review.productSlug}`} className="underline underline-offset-4">{review.productName}</Link>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface PostData {
  slug: string;
  title: string;
  content: string;
  coverImage: string | null;
  publishedAt: Date | null;
}

export function PostGrid({ posts }: { posts: PostData[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`} className="group block">
            <span className="relative block aspect-3/2 overflow-hidden rounded-xl bg-mist">
              {post.coverImage && <Image src={post.coverImage} alt="" fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />}
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold leading-snug underline-offset-4 group-hover:underline">{post.title}</h3>
          </Link>
          <p className="mt-2 line-clamp-2 text-muted-foreground">{plainText(post.content)}</p>
          {post.publishedAt && <time dateTime={post.publishedAt.toISOString()} className="mt-2 block text-sm text-muted-foreground">{formatDate(post.publishedAt)}</time>}
        </li>
      ))}
    </ul>
  );
}

export function BlogSection({ title, posts }: { title?: string | null; posts: PostData[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="container-shop">
      <SectionHeading title={title || "Çiçek bakımı"} href="/blog" linkLabel="Tüm yazılar" />
      <PostGrid posts={posts} />
    </section>
  );
}
