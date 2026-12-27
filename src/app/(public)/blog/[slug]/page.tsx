import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return {};
  return { title: `${post.title} | Florist Commerce` };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.isPublished) notFound();

  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      {post.publishedAt && (
        <p className="text-sm text-muted-foreground">{formatDate(post.publishedAt)}</p>
      )}
      <h1 className="mt-2 font-heading text-4xl font-semibold">{post.title}</h1>
      {post.coverImage && (
        <div className="relative mt-8 aspect-video overflow-hidden rounded-3xl bg-secondary">
          <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
        </div>
      )}
      <div className="prose prose-neutral mt-8 max-w-none text-lg leading-relaxed text-muted-foreground">
        <p>{post.content}</p>
      </div>
    </article>
  );
}
