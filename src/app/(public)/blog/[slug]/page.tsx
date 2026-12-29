import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { plainText, renderContent } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const getPost = cache((slug: string) => prisma.blogPost.findUnique({ where: { slug, isPublished: true } }));

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const description = plainText(post.content);
  return { title: post.title, description, openGraph: { title: post.title, description, type: "article", images: post.coverImage ? [post.coverImage] : undefined } };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6">
      <Breadcrumb items={[{ name: "Blog", href: "/blog" }, { name: post.title, href: `/blog/${post.slug}` }]} />
      <h1 className="font-heading text-4xl font-semibold leading-tight lg:text-5xl">{post.title}</h1>
      {post.publishedAt && <time dateTime={post.publishedAt.toISOString()} className="mt-3 block text-muted-foreground">{formatDate(post.publishedAt)}</time>}
      {post.coverImage && (
        <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl bg-mist">
          <Image src={post.coverImage} alt="" fill preload sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="rich-text mt-10 text-lg" dangerouslySetInnerHTML={{ __html: renderContent(post.content) }} />
    </article>
  );
}
