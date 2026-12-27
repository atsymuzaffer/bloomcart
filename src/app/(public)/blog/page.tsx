import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export const metadata = {
  title: "Çiçek Bakım Rehberi | Florist Commerce",
};

export default async function BlogListPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-4xl font-semibold">Çiçek Bakım Rehberi</h1>
      <p className="mt-2 text-muted-foreground">
        Çiçeklerinizi daha uzun süre taze tutmak ve doğru çiçeği seçmek için
        ipuçları.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card"
          >
            {post.coverImage && (
              <div className="relative aspect-video overflow-hidden bg-secondary">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            )}
            <div className="flex flex-1 flex-col gap-2 p-5">
              {post.publishedAt && (
                <p className="text-xs text-muted-foreground">
                  {formatDate(post.publishedAt)}
                </p>
              )}
              <h2 className="font-heading text-xl font-semibold group-hover:underline">
                {post.title}
              </h2>
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {post.content}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
