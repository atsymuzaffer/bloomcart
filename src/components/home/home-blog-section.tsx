import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Newspaper } from "@phosphor-icons/react/ssr";
import { formatDate } from "@/lib/format";

interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  coverImage: string | null;
  createdAt: Date;
}

export function HomeBlogSection({ posts }: { posts: BlogPostItem[] }) {
  if (!posts || posts.length === 0) return null;

  return (
    <section className="py-14 border-t border-slate-100 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              Çiçek & Bakım Rehberi
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Blog & İlham Veren Yazılar
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Çiçeklerin dili, evde bakım ipuçları ve özel gün hediye önerileri.
            </p>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 transition-colors group"
          >
            <span>Tüm Yazıları Gör</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.slice(0, 3).map((post) => {
            // İlk 120 karakteri özet olarak al
            const snippet = post.content.replace(/<[^>]*>?/gm, "").slice(0, 110) + "...";

            return (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all"
              >
                <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
                  {post.coverImage ? (
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <Newspaper className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-slate-800 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-slate-200/60 shadow-2xs">
                    {formatDate(post.createdAt)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {snippet}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Devamını Oku</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                    <span className="text-[11px] text-slate-400">3 dk okuma</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
