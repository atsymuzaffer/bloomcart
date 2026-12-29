"use server";

import { z } from "zod";
import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";
import { ALL_PERMISSIONS, findStaffChangeProblem } from "@/lib/constants/permissions";
import { emailSchema, passwordSchema } from "@/lib/validation";

const staffSchema = z.object({
  name: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalı.").max(120),
  email: emailSchema,
  password: passwordSchema.optional().or(z.literal("").transform(() => undefined)),
  phone: z.string().trim().max(20).optional(),
  role: z.enum(["ADMIN", "STAFF"]),
  isSuperAdmin: z.boolean(),
  permissions: z.array(z.string()).transform((keys) => keys.filter((key) => ALL_PERMISSIONS.includes(key))),
  isActive: z.boolean().default(true),
});

type StaffInput = z.input<typeof staffSchema>;
type Result = { success: true; error?: undefined } | { success?: undefined; error: string };

// Şifre özeti hiçbir zaman istemciye gönderilmez
const publicFields = {
  id: true, name: true, email: true, phone: true, role: true, permissions: true,
  isSuperAdmin: true, isActive: true, createdAt: true, updatedAt: true,
} as const;

export async function getAdminUsers() {
  await requirePermission("admins.manage");
  return prisma.user.findMany({
    where: { role: { in: ["ADMIN", "STAFF"] } },
    select: publicFields,
    orderBy: [{ isSuperAdmin: "desc" }, { role: "asc" }, { createdAt: "desc" }],
  });
}

const isLastSuperAdmin = async (id: string) =>
  (await prisma.user.count({ where: { isSuperAdmin: true, isActive: true, id: { not: id } } })) === 0;

export async function createAdminUser(input: StaffInput): Promise<Result> {
  const actor = await requirePermission("admins.manage");
  const parsed = staffSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { password, ...data } = parsed.data;
  if (!password) return { error: "Şifre belirleyin." };

  const problem = findStaffChangeProblem(actor, null, data);
  if (problem) return { error: problem };
  if (await prisma.user.findFirst({ where: { email: { equals: data.email, mode: "insensitive" } } })) {
    return { error: "Bu e-posta adresiyle kayıtlı bir kullanıcı var." };
  }

  const created = await prisma.user.create({
    data: { ...data, phone: data.phone || null, passwordHash: await hash(password, 12), emailVerified: new Date() },
    select: { id: true },
  });
  await logAdminAction(actor, "CREATE_STAFF", "User", created.id, { email: data.email, role: data.role });
  revalidatePath("/admin/yoneticiler");
  return { success: true };
}

export async function updateAdminUser(id: string, input: StaffInput): Promise<Result> {
  const actor = await requirePermission("admins.manage");
  const parsed = staffSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { password, ...data } = parsed.data;

  const target = await prisma.user.findFirst({ where: { id, role: { in: ["ADMIN", "STAFF"] } }, select: publicFields });
  if (!target) return { error: "Yönetici hesabı bulunamadı." };
  const problem = findStaffChangeProblem(actor, target, data);
  if (problem) return { error: problem };
  if (target.isSuperAdmin && (!data.isSuperAdmin || !data.isActive) && (await isLastSuperAdmin(id))) {
    return { error: "Son süper yöneticinin yetkisi kaldırılamaz." };
  }
  const duplicate = await prisma.user.findFirst({
    where: { email: { equals: data.email, mode: "insensitive" }, id: { not: id } },
  });
  if (duplicate) return { error: "Bu e-posta adresi başka bir hesapta kullanılıyor." };

  await prisma.user.update({
    where: { id },
    data: {
      ...data,
      phone: data.phone || null,
      ...(password ? { passwordHash: await hash(password, 12), sessionVersion: { increment: 1 } } : {}),
    },
  });
  await logAdminAction(actor, "UPDATE_STAFF", "User", id, { role: data.role, permissions: data.permissions });
  revalidatePath("/admin/yoneticiler");
  return { success: true };
}

export async function deleteAdminUser(id: string): Promise<Result> {
  const actor = await requirePermission("admins.manage");
  const target = await prisma.user.findFirst({ where: { id, role: { in: ["ADMIN", "STAFF"] } }, select: publicFields });
  if (!target) return { error: "Yönetici hesabı bulunamadı." };
  if (actor.id === id) return { error: "Kendi hesabınızı silemezsiniz." };
  const problem = findStaffChangeProblem(actor, target, null);
  if (problem) return { error: problem };
  if (target.isSuperAdmin && (await isLastSuperAdmin(id))) return { error: "Son süper yönetici silinemez." };

  await prisma.$transaction([
    // Personelin müşteri olarak verdiği siparişler kayıtta kalır
    prisma.order.updateMany({ where: { userId: id }, data: { userId: null } }),
    prisma.user.delete({ where: { id } }),
  ]);
  await logAdminAction(actor, "DELETE_STAFF", "User", id, { email: target.email });
  revalidatePath("/admin/yoneticiler");
  return { success: true };
}

export async function toggleAdminUserStatus(id: string, isActive: boolean): Promise<Result> {
  const actor = await requirePermission("admins.manage");
  const target = await prisma.user.findFirst({ where: { id, role: { in: ["ADMIN", "STAFF"] } }, select: publicFields });
  if (!target) return { error: "Yönetici hesabı bulunamadı." };
  if (actor.id === id && !isActive) return { error: "Kendi hesabınızı kapatamazsınız." };
  const problem = findStaffChangeProblem(actor, target, null);
  if (problem) return { error: problem };
  if (!isActive && target.isSuperAdmin && (await isLastSuperAdmin(id))) {
    return { error: "Son süper yönetici kapatılamaz." };
  }

  await prisma.user.update({ where: { id }, data: { isActive } });
  await logAdminAction(actor, isActive ? "ACTIVATE_STAFF" : "DEACTIVATE_STAFF", "User", id);
  revalidatePath("/admin/yoneticiler");
  return { success: true };
}
