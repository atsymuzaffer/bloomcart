import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { BlogManager } from "@/components/admin/blog-manager";

export const metadata = { title: "Blog" };

export default async function AdminBlogPage() {
  await requirePagePermission("cms.view");
  const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <PageHeader title="Blog" text="Bakım önerileri ve duyurular." />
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
