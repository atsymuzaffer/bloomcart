"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { imageUrlSchema, slugSchema } from "@/lib/validation";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

const postSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2).max(160),
  slug: slugSchema,
  content: z.string().min(10),
  coverImage: imageUrlSchema.optional(),
  isPublished: z.boolean(),
});

export type BlogPostInput = z.infer<typeof postSchema>;

export async function upsertBlogPost(input: BlogPostInput) {
  const actor = await requirePermission(input.id ? "cms.edit" : "cms.create");
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const data = parsed.data;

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
  await logAdminAction(actor, "UPSERT_BLOG_POST", "BlogPost", input.id, { title: input.title });
  return { success: true };
}

export async function deleteBlogPost(id: string) {
  const actor = await requirePermission("cms.delete");
  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  await logAdminAction(actor, "DELETE_BLOG_POST", "BlogPost", id);
  return { success: true };
}
