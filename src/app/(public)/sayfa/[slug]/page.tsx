import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { renderContent } from "@/lib/content";
import { getPageBySlug } from "@/lib/data/settings";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPageBySlug((await params).slug);
  return page ? { title: page.metaTitle || page.title, description: page.metaDescription || undefined } : {};
}

export default async function CmsPage({ params }: Props) {
  const page = await getPageBySlug((await params).slug);
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      <Breadcrumb items={[{ name: page.title, href: `/sayfa/${page.slug}` }]} />
      <h1 className="mb-8 font-heading text-4xl font-semibold lg:text-5xl">{page.title}</h1>
      <div className="rich-text" dangerouslySetInnerHTML={{ __html: renderContent(page.content) }} />
    </div>
  );
}
