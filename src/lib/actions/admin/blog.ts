"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Yetkisiz erişim");
  }
}

const postSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2).max(160),
  slug: z.string().min(2).max(160),
  content: z.string().min(10),
  coverImage: z.string().url().optional(),
  isPublished: z.boolean(),
});

export type BlogPostInput = z.infer<typeof postSchema>;

export async function upsertBlogPost(input: BlogPostInput) {
  await requireAdmin();
  const data = postSchema.parse(input);

  if (data.id) {
    const existing = await prisma.blogPost.findUnique({ where: { id: data.id } });
    const publishedAt = !data.isPublished
      ? null
      : (existing?.publishedAt ?? new Date());

    await prisma.blogPost.update({
      where: { id: data.id },
      data: { ...data, publishedAt },
    });
  } else {
    await prisma.blogPost.create({
      data: { ...data, publishedAt: data.isPublished ? new Date() : null },
    });
  }

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true };
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
}
