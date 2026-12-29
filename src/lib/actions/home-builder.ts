"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { logAdminAction } from "@/lib/audit";
import { requirePermission } from "@/lib/authz";
import { DEFAULT_HOME_SECTIONS, HOME_SECTIONS, type HomeSectionType } from "@/lib/constants/home-sections";
import { prisma } from "@/lib/prisma";
import { imageUrlSchema } from "@/lib/validation";
import type { SessionUser } from "@/types/next-auth";

type Result = { success: boolean; error?: string };

async function done(actor: SessionUser, action: string, id: string | null = null): Promise<Result> {
  await logAdminAction(actor, action, "HomeSection", id);
  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

/** Kayıt yoksa vitrinde görünen varsayılan düzeni veritabanına yazar. */
async function createDefaults() {
  await prisma.homeSection.createMany({ data: DEFAULT_HOME_SECTIONS.map((type, order) => ({ type, order })) });
}

export async function startHomeLayout(): Promise<Result> {
  const actor = await requirePermission("menus.edit");
  if ((await prisma.homeSection.count()) === 0) await createDefaults();
  return done(actor, "CREATE_HOME_LAYOUT");
}

export async function resetHomeLayout(): Promise<Result> {
  const actor = await requirePermission("menus.edit");
  await prisma.homeSection.deleteMany();
  await createDefaults();
  return done(actor, "RESET_HOME_LAYOUT");
}

export async function updateHomeSectionOrder(orderedIds: string[]): Promise<Result> {
  const actor = await requirePermission("menus.edit");
  await prisma.$transaction(orderedIds.map((id, order) => prisma.homeSection.update({ where: { id }, data: { order } })));
  return done(actor, "UPDATE_HOME_SECTION_ORDER");
}

const sectionSchema = z.object({
  isActive: z.boolean().optional(),
  title: z.string().trim().max(120).transform((value) => value || null).optional(),
  subtitle: z.string().trim().max(240).transform((value) => value || null).optional(),
  image: imageUrlSchema.or(z.literal("")).transform((value) => value || null).optional(),
});

export async function updateHomeSection(id: string, input: z.input<typeof sectionSchema>): Promise<Result> {
  const actor = await requirePermission("menus.edit");
  const parsed = sectionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  await prisma.homeSection.update({ where: { id }, data: parsed.data });
  return done(actor, "UPDATE_HOME_SECTION", id);
}

export async function createHomeSection(type: HomeSectionType): Promise<Result> {
  const actor = await requirePermission("menus.edit");
  if (!(type in HOME_SECTIONS)) return { success: false, error: "Bölüm türü geçersiz." };
  const last = await prisma.homeSection.findFirst({ orderBy: { order: "desc" } });
  await prisma.homeSection.create({ data: { type, order: (last?.order ?? -1) + 1 } });
  return done(actor, "CREATE_HOME_SECTION");
}

export async function deleteHomeSection(id: string): Promise<Result> {
  const actor = await requirePermission("menus.edit");
  await prisma.homeSection.delete({ where: { id } });
  return done(actor, "DELETE_HOME_SECTION", id);
}
