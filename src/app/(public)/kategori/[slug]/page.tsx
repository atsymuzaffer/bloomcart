import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ProductListing, type ListingSearchParams } from "@/components/catalog/product-listing";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { getCategoryBySlug, getCategoryWhere } from "@/lib/data/catalog";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: ListingSearchParams;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.name}: fiyatları, boy seçenekleri ve teslimat günleri.`,
    alternates: { canonical: `/kategori/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug === "tum-cicekler") permanentRedirect("/cicekler");
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const trail = [category.parent?.parent, category.parent, category]
    .filter((c) => !!c)
    .map((c) => ({ name: c.name, href: `/kategori/${c.slug}` }));
  // Alt kategorisi yoksa kardeş kategoriler arasında geçiş sunulur
  const links = category.children.length > 0 ? category.children : (category.parent?.children ?? []);

  return (
    <div className="container-shop">
      <Breadcrumb items={trail} />
      {category.bannerImage && (
        <div className="relative mb-8 aspect-2/1 overflow-hidden rounded-2xl bg-mist sm:aspect-4/1">
          <Image src={category.mobileBannerImage || category.bannerImage} alt="" fill preload sizes="100vw" className="object-cover sm:hidden" />
          <Image src={category.bannerImage} alt="" fill preload sizes="(min-width: 1280px) 1216px, 100vw" className="hidden object-cover sm:block" />
        </div>
      )}
      <h1 className="mb-6 font-heading text-4xl font-semibold lg:text-5xl">{category.name}</h1>
      {links.length > 0 && (
        <nav aria-label="Alt kategoriler" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {links.map((link) => (
            <Link
              key={link.id}
              href={`/kategori/${link.slug}`}
              aria-current={link.id === category.id ? "page" : undefined}
              className="shrink-0 rounded-full bg-secondary px-5 py-2.5 font-medium hover:bg-mist aria-[current=page]:bg-primary aria-[current=page]:text-white"
            >
              {link.name}
            </Link>
          ))}
        </nav>
      )}
      <ProductListing
        where={await getCategoryWhere(category)}
        searchParams={searchParams}
        basePath={`/kategori/${category.slug}`}
        emptyText="Bu kategoriye ürün eklendiğinde burada göreceksiniz."
      />
    </div>
  );
}
