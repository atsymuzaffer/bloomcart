import type { Metadata } from "next";
import { PostGrid } from "@/components/home/sections";
import { EmptyState } from "@/components/shared/empty-state";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Çiçek bakımı ve blog",
  description: "Kesme çiçek ve saksı bitkilerini uzun yaşatmak için pratik bilgiler.",
};

export default async function BlogListPage() {
  const posts = await prisma.blogPost.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="container-shop pt-10">
      <h1 className="font-heading text-4xl font-semibold lg:text-5xl">Çiçek bakımı</h1>
      <p className="mb-10 mt-3 max-w-xl text-lg text-muted-foreground">Çiçeğiniz daha uzun yaşasın diye kısa ve uygulanabilir bilgiler.</p>
      {posts.length > 0 ? <PostGrid posts={posts} /> : <EmptyState title="Henüz yazı yok" text="İlk yazımız yayımlandığında burada olacak." href="/cicekler" action="Çiçeklere bak" />}
    </div>
  );
}
