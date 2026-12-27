"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { hash } from "bcryptjs";
import { hasPermission } from "@/lib/constants/permissions";

// Admin veya Süper Admin Yetki Kontrolü
async function requireAdminManagement() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Oturum açmanız gerekmektedir.");
  }

  const user = session.user as any;
  const canManage = user.isSuperAdmin || user.role === "ADMIN" || hasPermission(user, "admins.manage");

  if (!canManage) {
    throw new Error("Bu işlemi gerçekleştirmek için 'Yönetici & Yetki Yönetimi' yetkisine sahip olmalısınız.");
  }

  return session.user;
}

export async function getAdminUsers() {
  await requireAdminManagement();

  const users = await prisma.user.findMany({
    where: {
      role: { in: ["ADMIN", "STAFF"] },
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      permissions: true,
      isSuperAdmin: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [
      { isSuperAdmin: "desc" },
      { role: "asc" },
      { createdAt: "desc" },
    ],
  });

  return users;
}

export async function createAdminUser(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "ADMIN" | "STAFF";
  isSuperAdmin: boolean;
  permissions: string[];
}) {
  const currentUser = await requireAdminManagement();

  if (!data.name?.trim() || !data.email?.trim() || !data.password?.trim()) {
    return { error: "Ad Soyad, E-posta ve Şifre alanları zorunludur." };
  }

  if (data.password.length < 6) {
    return { error: "Şifre en az 6 karakter uzunluğunda olmalıdır." };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email.toLowerCase().trim() },
  });

  if (existingUser) {
    return { error: "Bu e-posta adresi ile kayıtlı bir kullanıcı zaten mevcut." };
  }

  // Sadece Süper Adminler başka bir kullanıcıya isSuperAdmin yetkisi verebilir
  const canGrantSuperAdmin = (currentUser as any).isSuperAdmin || (currentUser as any).role === "ADMIN";
  const isSuperAdmin = canGrantSuperAdmin ? data.isSuperAdmin : false;

  const passwordHash = await hash(data.password, 12);

  const newUser = await prisma.user.create({
    data: {
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash,
      phone: data.phone?.trim() || null,
      role: data.role,
      isSuperAdmin,
      permissions: isSuperAdmin ? ["admins.manage", ...data.permissions] : data.permissions,
      isActive: true,
    },
  });

  revalidatePath("/admin/yoneticiler");
  return { success: true, user: newUser };
}

export async function updateAdminUser(
  id: string,
  data: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    role: "ADMIN" | "STAFF";
    isSuperAdmin: boolean;
    permissions: string[];
    isActive: boolean;
  }
) {
  const currentUser = await requireAdminManagement();

  const targetUser = await prisma.user.findUnique({
    where: { id },
  });

  if (!targetUser) {
    return { error: "Kullanıcı bulunamadı." };
  }

  // Eğer tek süper admin ise ve yetkisi kaldırılmaya çalışılıyorsa engelle
  if (targetUser.isSuperAdmin && !data.isSuperAdmin) {
    const totalSuperAdmins = await prisma.user.count({
      where: { isSuperAdmin: true, isActive: true },
    });
    if (totalSuperAdmins <= 1) {
      return { error: "Sistemdeki son Süper Yönetici yetkisini kaldıramazsınız!" };
    }
  }

  const updatePayload: any = {
    name: data.name.trim(),
    email: data.email.toLowerCase().trim(),
    phone: data.phone?.trim() || null,
    role: data.role,
    isSuperAdmin: data.isSuperAdmin,
    permissions: data.isSuperAdmin ? ["admins.manage", ...data.permissions] : data.permissions,
    isActive: data.isActive,
  };

  if (data.password && data.password.trim().length >= 6) {
    updatePayload.passwordHash = await hash(data.password.trim(), 12);
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updatePayload,
  });

  revalidatePath("/admin/yoneticiler");
  return { success: true, user: updated };
}

export async function deleteAdminUser(id: string) {
  const currentUser = await requireAdminManagement();

  if (currentUser.id === id) {
    return { error: "Kendi yönetici hesabınızı silemezsiniz!" };
  }

  const targetUser = await prisma.user.findUnique({
    where: { id },
  });

  if (!targetUser) {
    return { error: "Silinecek kullanıcı bulunamadı." };
  }

  if (targetUser.isSuperAdmin) {
    const totalSuperAdmins = await prisma.user.count({
      where: { isSuperAdmin: true, isActive: true },
    });
    if (totalSuperAdmins <= 1) {
      return { error: "Sistemdeki son Süper Yönetici hesabını silemezsiniz!" };
    }
  }

  await prisma.user.delete({
    where: { id },
  });

  revalidatePath("/admin/yoneticiler");
  return { success: true };
}

export async function toggleAdminUserStatus(id: string, isActive: boolean) {
  const currentUser = await requireAdminManagement();

  if (currentUser.id === id && !isActive) {
    return { error: "Kendi yönetici hesabınızı pasife alamazsınız!" };
  }

  await prisma.user.update({
    where: { id },
    data: { isActive },
  });

  revalidatePath("/admin/yoneticiler");
  return { success: true };
}
