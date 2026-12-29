import type { Metadata } from "next";
import { renderContent } from "@/lib/content";
import { getPageBySlug } from "@/lib/data/settings";

/**
 * Yönetim panelinde aynı adresle (slug) bir sayfa yayınlanmışsa onu, yoksa
 * koddaki varsayılan metni gösterir.
 */
export async function ContentPage({ slug, title, children }: { slug: string; title: string; children: React.ReactNode }) {
  const page = await getPageBySlug(slug);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      <h1 className="mb-8 font-heading text-4xl font-semibold lg:text-5xl">{page?.title || title}</h1>
      {page?.content ? <div className="rich-text" dangerouslySetInnerHTML={{ __html: renderContent(page.content) }} /> : <div className="rich-text">{children}</div>}
    </article>
  );
}

export async function contentMetadata(slug: string, title: string, description?: string): Promise<Metadata> {
  const page = await getPageBySlug(slug);
  return { title: page?.metaTitle || page?.title || title, description: page?.metaDescription || description };
}
