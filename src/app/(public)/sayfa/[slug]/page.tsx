import { notFound } from "next/navigation";
import { getPageBySlug } from "@/lib/data/settings";
import Link from "next/link";
import { CaretRight, FileText } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);

  if (!page) {
    return { title: "Sayfa Bulunamadı | Florist Commerce" };
  }

  return {
    title: page.metaTitle || `${page.title} | Florist Commerce`,
    description: page.metaDescription || undefined,
  };
}

export default async function CMSPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);

  if (!page) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6">
        <Link href="/" className="hover:text-slate-900 transition-colors">
          Ana Sayfa
        </Link>
        <CaretRight className="h-3 w-3" />
        <span className="font-semibold text-slate-800">{page.title}</span>
      </nav>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xs">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-emerald-700 shrink-0">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              {page.title}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Example Florist Bilgilendirme Metni
            </p>
          </div>
        </div>

        <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
          {page.content}
        </div>
      </div>
    </div>
  );
}
