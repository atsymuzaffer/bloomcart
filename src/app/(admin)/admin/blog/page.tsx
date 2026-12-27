import { prisma } from "@/lib/prisma";
import { BlogManager } from "@/components/admin/blog-manager";

export const metadata = { title: "Blog | Admin" };

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Blog Yazıları</h1>
        <p className="mt-1 text-muted-foreground">{posts.length} yazı</p>
      </div>
      <BlogManager
        posts={posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          content: p.content,
          coverImage: p.coverImage,
          isPublished: p.isPublished,
        }))}
      />
    </div>
  );
}
